import { describe, it, expect, afterAll } from "vitest";
import {
  hashPassword,
  verifyPassword,
  signSubscriberToken,
  verifySubscriberToken,
} from "@/lib/tokens";
import {
  enquirySchema,
  isAllowedExternalUrl,
  validateUploadFile,
} from "@/lib/validation";
import {
  canEditContent,
  canExportData,
  canManageEnquiries,
  canManageSettingsOrTeam,
  canPublish,
} from "@/lib/auth";
import { prisma } from "@/lib/db";
import { enqueueAndAttemptEmail } from "@/lib/email";

describe("Security & Token Cryptography", () => {
  it("hashes and verifies passwords with scrypt timing-safe check", () => {
    const hash = hashPassword("StudioGrade1-StrongPass!");
    expect(hash).toContain(":");
    expect(verifyPassword("StudioGrade1-StrongPass!", hash)).toBe(true);
    expect(verifyPassword("wrong-password", hash)).toBe(false);
  });

  it("signs and verifies scoped subscriber confirmation & unsubscribe tokens", () => {
    const token = signSubscriberToken("sub_123", "engineer@example.com", "confirm");
    const verified = verifySubscriberToken(token, "confirm");
    expect(verified).not.toBeNull();
    expect(verified?.subId).toBe("sub_123");
    expect(verified?.email).toBe("engineer@example.com");

    // Wrong action fails
    expect(verifySubscriberToken(token, "unsubscribe")).toBeNull();

    // Tampered token fails
    const tampered = `${token.slice(0, -3)}xxx`;
    expect(verifySubscriberToken(tampered, "confirm")).toBeNull();
  });
});

describe("PRD Validation & Allowlist Boundaries", () => {
  it("enforces external checkout URL allowlist and rejects open redirects", () => {
    expect(isAllowedExternalUrl("https://selar.co/mixing-fundamentals").valid).toBe(true);
    expect(isAllowedExternalUrl("https://store.selar.com/item").valid).toBe(true);
    expect(isAllowedExternalUrl("http://selar.co/insecure").valid).toBe(false);
    expect(isAllowedExternalUrl("https://evil-phishing.example.com/pay").valid).toBe(false);
    expect(isAllowedExternalUrl("").valid).toBe(false);
  });

  it("validates upload file magic bytes and rejects SVG/HTML/spoofed files", () => {
    const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
    expect(validateUploadFile("image/png", validPng).valid).toBe(true);

    const validPdf = Buffer.from("%PDF-1.7\n1 0 obj\n");
    expect(validateUploadFile("application/pdf", validPdf).valid).toBe(true);

    const fakePng = Buffer.from("<script>alert(1)</script>");
    expect(validateUploadFile("image/png", fakePng).valid).toBe(false);
    expect(validateUploadFile("image/svg+xml", Buffer.from("<svg/>")).valid).toBe(false);
  });

  it("validates enquiry schema limits matching FR-12", () => {
    const good = enquirySchema.safeParse({
      name: "Chidi Okafor",
      email: "chidi@church.org",
      category: "Installation",
      message: "We need an acoustic assessment for our 800-seat auditorium.",
    });
    expect(good.success).toBe(true);

    const tooLong = enquirySchema.safeParse({
      name: "Chidi",
      email: "chidi@church.org",
      category: "Installation",
      message: "x".repeat(5001),
    });
    expect(tooLong.success).toBe(false);
  });
});

describe("RBAC Matrix (PRD Section 10)", () => {
  it("enforces strict role capabilities across Owner, Editor and Operations", () => {
    expect(canPublish("OWNER_ADMIN")).toBe(true);
    expect(canPublish("EDITOR")).toBe(false);
    expect(canPublish("OPERATIONS")).toBe(false);

    expect(canEditContent("EDITOR")).toBe(true);
    expect(canEditContent("OPERATIONS")).toBe(false);

    expect(canManageEnquiries("OPERATIONS")).toBe(true);
    expect(canManageEnquiries("EDITOR")).toBe(false);

    expect(canManageSettingsOrTeam("OWNER_ADMIN")).toBe(true);
    expect(canManageSettingsOrTeam("EDITOR")).toBe(false);
    expect(canManageSettingsOrTeam("OPERATIONS")).toBe(false);

    expect(canExportData("OWNER_ADMIN")).toBe(true);
    expect(canExportData("OPERATIONS")).toBe(false);
  });
});

describe("Database Persistence & Email Outbox Resilience", () => {
  const testIds: string[] = [];
  const testJobKeys: string[] = [];

  afterAll(async () => {
    if (testJobKeys.length) {
      await prisma.emailJob.deleteMany({
        where: { businessEventKey: { in: testJobKeys } },
      });
    }
    if (testIds.length) {
      await prisma.enquiry.deleteMany({ where: { id: { in: testIds } } });
    }
    delete process.env.SIMULATE_EMAIL_FAILURE;
  });

  it("retains accepted enquiries and records failed EmailJob when email provider fails", async () => {
    const dedup = `test-dedup-${Date.now()}`;
    const enq = await prisma.enquiry.create({
      data: {
        dedupKey: dedup,
        name: "Test Sound Lead",
        email: "lead@example.org",
        category: "Consultancy",
        message: "Testing resilient persistence under email outage.",
        status: "NEW",
      },
    });
    testIds.push(enq.id);

    process.env.SIMULATE_EMAIL_FAILURE = "1";
    const key = `test-outage:${enq.id}`;
    testJobKeys.push(key);
    const job = await enqueueAndAttemptEmail({
      template: "enquiry_staff_alert",
      recipientEmail: "staff@example.org",
      subject: "Test Outage",
      htmlBody: "<p>Test</p>",
      textBody: "Test",
      businessEventKey: key,
      relatedEnquiryId: enq.id,
    });

    expect(job?.status).toBe("FAILED");
    expect(job?.attempts).toBe(1);

    // Enquiry still safely exists in DB!
    const persisted = await prisma.enquiry.findUnique({ where: { id: enq.id } });
    expect(persisted).not.toBeNull();
    expect(persisted?.status).toBe("NEW");

    // Replaying the same businessEventKey does not create duplicate jobs
    const replay = await enqueueAndAttemptEmail({
      template: "enquiry_staff_alert",
      recipientEmail: "staff@example.org",
      subject: "Test Outage",
      htmlBody: "<p>Test</p>",
      textBody: "Test",
      businessEventKey: key,
      relatedEnquiryId: enq.id,
    });
    expect(replay?.id).toBe(job?.id);
  });

  it("contains all 5 seeded services, 5 projects, 2 preview-only products, and 3 staff roles", async () => {
    const [services, projects, products, users] = await Promise.all([
      prisma.service.count({ where: { status: "PUBLISHED" } }),
      prisma.project.count({ where: { status: "PUBLISHED" } }),
      prisma.product.findMany({ where: { status: "PUBLISHED" } }),
      prisma.staffUser.findMany(),
    ]);

    expect(services).toBeGreaterThanOrEqual(5);
    expect(projects).toBeGreaterThanOrEqual(5);
    expect(products.length).toBeGreaterThanOrEqual(2);
    expect(products.some((p) => p.slug === "mixing-fundamentals")).toBe(true);
    expect(products.some((p) => p.slug === "stage-first")).toBe(true);
    expect(users.map((u) => u.role).sort()).toEqual([
      "EDITOR",
      "OPERATIONS",
      "OWNER_ADMIN",
    ]);
  });
});
