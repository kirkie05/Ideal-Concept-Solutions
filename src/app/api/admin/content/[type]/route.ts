import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  canPublish,
  logAudit,
  requireApiStaff,
} from "@/lib/auth";
import { getSiteSettings } from "@/lib/content";
import { isAllowedExternalUrl, safeJsonParse } from "@/lib/validation";

export type ContentTypeKey =
  | "content"
  | "services"
  | "projects"
  | "products"
  | "training"
  | "events"
  | "insights";

const VALID_TYPES: ContentTypeKey[] = [
  "content",
  "services",
  "projects",
  "products",
  "training",
  "events",
  "insights",
];

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ type: string }> }
) {
  const auth = await requireApiStaff(["OWNER_ADMIN", "EDITOR"]);
  if (auth.error) return auth.error;

  const { type } = await context.params;
  if (!VALID_TYPES.includes(type as ContentTypeKey)) {
    return NextResponse.json({ error: "Unknown content type." }, { status: 400 });
  }

  const q = req.nextUrl.searchParams.get("q")?.trim().toLowerCase() || "";
  const statusFilter = req.nextUrl.searchParams.get("status")?.trim() || "";

  let rows: Record<string, unknown>[] = [];
  switch (type as ContentTypeKey) {
    case "content":
      rows = await prisma.siteContentRecord.findMany({
        orderBy: { updatedAt: "desc" },
      });
      break;
    case "services":
      rows = await prisma.service.findMany({
        orderBy: [{ orderIndex: "asc" }, { updatedAt: "desc" }],
      });
      break;
    case "projects":
      rows = await prisma.project.findMany({
        orderBy: { updatedAt: "desc" },
      });
      break;
    case "products":
      rows = await prisma.product.findMany({
        orderBy: { updatedAt: "desc" },
      });
      break;
    case "training":
      rows = await prisma.trainingProgramme.findMany({
        include: { cohorts: true },
        orderBy: { updatedAt: "desc" },
      });
      break;
    case "events":
      rows = await prisma.event.findMany({
        orderBy: { updatedAt: "desc" },
      });
      break;
    case "insights":
      rows = await prisma.article.findMany({
        orderBy: { updatedAt: "desc" },
      });
      break;
  }

  const filtered = rows.filter((r) => {
    const title = String(r.title || "").toLowerCase();
    const slug = String(r.slug || "").toLowerCase();
    const status = String(r.status || "");
    if (q && !title.includes(q) && !slug.includes(q)) return false;
    if (statusFilter && status !== statusFilter) return false;
    return true;
  });

  return NextResponse.json({ ok: true, items: filtered });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ type: string }> }
) {
  const auth = await requireApiStaff(["OWNER_ADMIN", "EDITOR"]);
  if (auth.error) return auth.error;
  const staff = auth.staff;

  const { type } = await context.params;
  if (!VALID_TYPES.includes(type as ContentTypeKey)) {
    return NextResponse.json({ error: "Unknown content type." }, { status: 400 });
  }

  const body = (await req.json()) as Record<string, unknown>;
  const title = String(body.title || "").trim();
  const slug = slugify(String(body.slug || title));
  const requestedStatus = String(body.status || "DRAFT");

  if (!title || !slug) {
    return NextResponse.json(
      { error: "Title and URL slug are required." },
      { status: 400 }
    );
  }

  // Strictly block Editor from publishing directly via API (FR-16 & Section 10)
  if (
    (requestedStatus === "PUBLISHED" ||
      requestedStatus === "ARCHIVED" ||
      requestedStatus === "OPEN") &&
    !canPublish(staff.role)
  ) {
    await logAudit({
      actorId: staff.id,
      actorEmail: staff.email,
      action: "PUBLISH_DENIED",
      targetType: type,
      outcome: "DENIED",
    });
    return NextResponse.json(
      {
        error:
          "Editors can save drafts or submit for review. Only Owner/Admin can publish.",
      },
      { status: 403 }
    );
  }

  try {
    let created: { id: string; version: number; [k: string]: unknown };

    switch (type as ContentTypeKey) {
      case "content":
        created = await prisma.siteContentRecord.create({
          data: {
            slug,
            sectionKey: String(body.sectionKey || "page"),
            title,
            summary: String(body.summary || ""),
            body: String(body.body || ""),
            seoTitle: String(body.seoTitle || ""),
            seoDescription: String(body.seoDescription || ""),
            canonicalUrl: String(body.canonicalUrl || ""),
            status: requestedStatus,
            sourceNotes: String(body.sourceNotes || ""),
            approvalNotes: String(body.approvalNotes || ""),
            updatedByName: staff.displayName,
            publishedAt: requestedStatus === "PUBLISHED" ? new Date() : null,
          },
        });
        break;

      case "services":
        created = await prisma.service.create({
          data: {
            slug,
            orderIndex: Number(body.orderIndex || 6),
            kicker: String(body.kicker || "SERVICES"),
            title,
            headline: String(body.headline || title),
            shortSummary: String(body.shortSummary || ""),
            body: String(body.body || ""),
            scopeTitle: String(body.scopeTitle || "What the engagement can cover"),
            scopeItemsJson: JSON.stringify(
              Array.isArray(body.scopeItems) ? body.scopeItems : []
            ),
            extraHeading: String(body.extraHeading || ""),
            extraBody: String(body.extraBody || ""),
            closingHeading: String(body.closingHeading || ""),
            closingBody: String(body.closingBody || ""),
            ctaLabel: String(body.ctaLabel || "Discuss Your Project"),
            enquiryCategory: String(body.enquiryCategory || "Other"),
            tagsJson: JSON.stringify(Array.isArray(body.tags) ? body.tags : []),
            status: requestedStatus,
            sourceNotes: String(body.sourceNotes || ""),
            approvalNotes: String(body.approvalNotes || ""),
            updatedByName: staff.displayName,
          },
        });
        break;

      case "projects": {
        const exactRole = String(body.exactRole || "").trim();
        if (requestedStatus === "PUBLISHED" && !exactRole) {
          return NextResponse.json(
            { error: "Add an explicit engineering role before publishing." },
            { status: 400 }
          );
        }
        created = await prisma.project.create({
          data: {
            slug,
            title,
            category: String(body.category || "Recording"),
            exactRole,
            artistOrOrg: String(body.artistOrOrg || ""),
            projectDate: String(body.projectDate || ""),
            location: String(body.location || ""),
            summary: String(body.summary || ""),
            assignment: String(body.assignment || ""),
            contribution: String(body.contribution || ""),
            projectNotes: String(body.projectNotes || ""),
            imageCaption: String(body.imageCaption || ""),
            imageRightsStatus: String(body.imageRightsStatus || "ILLUSTRATIVE"),
            status: requestedStatus,
            sourceNotes: String(body.sourceNotes || ""),
            approvalNotes: String(body.approvalNotes || ""),
            updatedByName: staff.displayName,
          },
        });
        break;
      }

      case "products": {
        const availability = String(body.availability || "DRAFT");
        const salesProvider = String(body.salesProvider || "").trim();
        const checkoutUrl = String(body.checkoutUrl || "").trim();
        if (availability === "AVAILABLE") {
          const settings = await getSiteSettings();
          const hosts = safeJsonParse<string[]>(
            settings.approvedSalesHostsJson,
            ["selar.co", "selar.com"]
          );
          const urlCheck = isAllowedExternalUrl(checkoutUrl, hosts);
          if (!salesProvider || !urlCheck.valid) {
            return NextResponse.json(
              {
                error:
                  "Add a sales provider and valid approved checkout URL before marking this product Available.",
              },
              { status: 400 }
            );
          }
        }
        created = await prisma.product.create({
          data: {
            slug,
            title,
            subtitle: String(body.subtitle || ""),
            productType: String(body.productType || "Book"),
            author: String(body.author || "David Joshua Owulo"),
            edition: String(body.edition || ""),
            tagline: String(body.tagline || ""),
            summary: String(body.summary || ""),
            description: String(body.description || ""),
            intendedReaders: String(body.intendedReaders || ""),
            availability,
            salesProvider,
            checkoutUrl,
            priceMinor:
              body.priceMinor !== undefined &&
              body.priceMinor !== null &&
              body.priceMinor !== ""
                ? Number(body.priceMinor)
                : null,
            currency: String(body.currency || ""),
            productTerms: String(body.productTerms || ""),
            sampleApproved: Boolean(body.sampleApproved ?? false),
            rightsNotes: String(body.rightsNotes || ""),
            status: requestedStatus,
            updatedByName: staff.displayName,
          },
        });
        break;
      }

      case "training":
        created = await prisma.trainingProgramme.create({
          data: {
            slug,
            category: String(body.category || "PROFESSIONAL DEVELOPMENT"),
            title,
            tagline: String(body.tagline || ""),
            summary: String(body.summary || ""),
            intendedParticipants: String(body.intendedParticipants || ""),
            prerequisites: String(body.prerequisites || ""),
            outcomesJson: JSON.stringify(
              Array.isArray(body.outcomes) ? body.outcomes : []
            ),
            curriculumJson: JSON.stringify(
              Array.isArray(body.curriculum) ? body.curriculum : []
            ),
            deliveryNotes: String(body.deliveryNotes || ""),
            enquiryCategory: String(body.enquiryCategory || "Training"),
            status: requestedStatus,
            sourceNotes: String(body.sourceNotes || ""),
            updatedByName: staff.displayName,
          },
        });
        break;

      case "events": {
        if (requestedStatus === "OPEN") {
          if (
            !body.startAt ||
            !body.format ||
            !body.venueOrAccess ||
            !body.registrationUrl
          ) {
            return NextResponse.json(
              {
                error:
                  "Add the required confirmed event details before opening registration.",
              },
              { status: 400 }
            );
          }
        }
        created = await prisma.event.create({
          data: {
            slug,
            title,
            eventType: String(body.eventType || "Workshop"),
            summary: String(body.summary || ""),
            introduction: String(body.introduction || ""),
            intendedParticipants: String(body.intendedParticipants || ""),
            facilitators: String(body.facilitators || ""),
            startAt: body.startAt ? new Date(String(body.startAt)) : null,
            endAt: body.endAt ? new Date(String(body.endAt)) : null,
            timezone: String(body.timezone || "Africa/Lagos (WAT)"),
            format: String(body.format || ""),
            venueOrAccess: String(body.venueOrAccess || ""),
            registrationUrl: String(body.registrationUrl || ""),
            registrationTerms: String(body.registrationTerms || ""),
            status: requestedStatus,
            updatedByName: staff.displayName,
          },
        });
        break;
      }

      case "insights": {
        const articleBody = String(body.body || "").trim();
        const author = String(body.author || "").trim();
        if (requestedStatus === "PUBLISHED" && (!articleBody || !author)) {
          return NextResponse.json(
            { error: "Add the approved article body and author before publishing." },
            { status: 400 }
          );
        }
        created = await prisma.article.create({
          data: {
            slug,
            title,
            category: String(body.category || "Mixing"),
            excerpt: String(body.excerpt || ""),
            body: articleBody,
            author: author || "David Joshua Owulo",
            figureCaptions: String(body.figureCaptions || ""),
            publishedAt: requestedStatus === "PUBLISHED" ? new Date() : null,
            status: requestedStatus,
            approvalNotes: String(body.approvalNotes || ""),
            updatedByName: staff.displayName,
          },
        });
        break;
      }
    }

    await prisma.contentRevision.create({
      data: {
        entityType: type,
        entityId: created.id,
        version: 1,
        snapshotJson: JSON.stringify(created),
        changeSummary: "Initial record created",
        authorId: staff.id,
        authorName: staff.displayName,
      },
    });

    await logAudit({
      actorId: staff.id,
      actorEmail: staff.email,
      action: `CREATE_${type.toUpperCase()}`,
      targetType: type,
      targetId: created.id,
      outcome: "SUCCESS",
    });

    return NextResponse.json({ ok: true, item: created }, { status: 201 });
  } catch (err) {
    console.error("Create content error:", err);
    return NextResponse.json(
      { error: "Could not save record. Ensure the URL slug is unique." },
      { status: 400 }
    );
  }
}
