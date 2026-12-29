import { prisma } from "./db";
import { safeJsonParse } from "./validation";

export async function getSiteSettings() {
  const existing = await prisma.siteSettings.findUnique({
    where: { id: "default" },
  });
  if (existing) return existing;
  return {
    id: "default",
    companyName: "Ideal Concept Solutions",
    descriptor: "AUDIO / SYSTEMS / EDUCATION",
    address: "8 Atunwa Street, off Unity Road, Ikeja, Lagos, Nigeria",
    founderName: "David Joshua Owulo",
    defaultSeoTitle: "Ideal Concept Solutions — Studio Thinking. Live Sound.",
    defaultSeoDescription:
      "Professional audio engineering, live sound production, audiovisual integration, consultancy and practical audio education from Lagos, Nigeria.",
    publicEmail: "idealconceptsolutions@gmail.com",
    publicPhonePrimary: "+234 803 439 8177",
    publicPhoneSecondary: "+234 818 875 2164",
    whatsappUrl: "https://wa.me/2348034398177",
    enquiryRecipients: "idealconceptsolutions@gmail.com",
    instagramUrl: "https://instagram.com/idealconceptsolutions",
    youtubeUrl: "",
    facebookUrl: "",
    additionalLinkUrl: "",
    emailProvider: "Resend",
    senderDomain: "idealconceptsolutions.com",
    senderAddress: "no-reply@idealconceptsolutions.com",
    approvedSalesHostsJson: JSON.stringify(["selar.co", "selar.com"]),
    analyticsEnabled: true,
    analyticsConsentRequired: true,
    updatedAt: new Date(),
  };
}

export async function getPublishedServices() {
  const rows = await prisma.service.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { orderIndex: "asc" },
  });
  return rows.map((s) => ({
    ...s,
    scopeItems: safeJsonParse<string[]>(s.scopeItemsJson, []),
    tags: safeJsonParse<string[]>(s.tagsJson, []),
  }));
}

export async function getPublishedServiceBySlug(slug: string) {
  const s = await prisma.service.findFirst({
    where: { slug, status: "PUBLISHED" },
  });
  if (!s) return null;
  return {
    ...s,
    scopeItems: safeJsonParse<string[]>(s.scopeItemsJson, []),
    tags: safeJsonParse<string[]>(s.tagsJson, []),
  };
}

export async function getPublicProducts() {
  const rows = await prisma.product.findMany({
    where: {
      status: "PUBLISHED",
      availability: { in: ["COMING_SOON", "PREVIEW_ONLY", "AVAILABLE"] },
    },
    orderBy: { createdAt: "asc" },
  });
  return rows.map((p) => ({
    ...p,
    contents: safeJsonParse<{ part: string; summary: string }[]>(
      p.contentsJson,
      []
    ),
    highlights: safeJsonParse<string[]>(p.highlightsJson, []),
    samplePages: safeJsonParse<
      {
        pageNumber: number;
        section: string;
        heading: string;
        body: string;
        callout?: string;
      }[]
    >(p.samplePagesJson, []),
  }));
}

export async function getProductBySlug(slug: string) {
  const p = await prisma.product.findUnique({ where: { slug } });
  if (!p) return null;
  if (p.status !== "PUBLISHED" && p.availability !== "ARCHIVED") return null;
  return {
    ...p,
    contents: safeJsonParse<{ part: string; summary: string }[]>(
      p.contentsJson,
      []
    ),
    highlights: safeJsonParse<string[]>(p.highlightsJson, []),
    samplePages: safeJsonParse<
      {
        pageNumber: number;
        section: string;
        heading: string;
        body: string;
        callout?: string;
      }[]
    >(p.samplePagesJson, []),
  };
}

export async function getPublishedProjects() {
  const rows = await prisma.project.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { createdAt: "asc" },
  });
  return rows.map((p) => ({
    ...p,
    relatedServiceSlugs: safeJsonParse<string[]>(p.relatedServiceSlugsJson, []),
  }));
}

export async function getPublishedProjectBySlug(slug: string) {
  const p = await prisma.project.findFirst({
    where: { slug, status: "PUBLISHED" },
  });
  if (!p) return null;
  return {
    ...p,
    relatedServiceSlugs: safeJsonParse<string[]>(p.relatedServiceSlugsJson, []),
  };
}

export async function getPublishedProgrammes() {
  const rows = await prisma.trainingProgramme.findMany({
    where: { status: "PUBLISHED" },
    include: {
      cohorts: {
        where: { status: { in: ["OPEN", "CLOSED", "CANCELLED", "PLANNED"] } },
        orderBy: { startAt: "asc" },
      },
    },
    orderBy: { createdAt: "asc" },
  });
  return rows.map((prog) => ({
    ...prog,
    outcomes: safeJsonParse<string[]>(prog.outcomesJson, []),
    curriculum: safeJsonParse<{ title: string; detail: string }[]>(
      prog.curriculumJson,
      []
    ),
  }));
}

export async function getPublishedProgrammeBySlug(slug: string) {
  const prog = await prisma.trainingProgramme.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      cohorts: {
        where: { status: { in: ["OPEN", "CLOSED", "CANCELLED", "PLANNED"] } },
        orderBy: { startAt: "asc" },
      },
    },
  });
  if (!prog) return null;
  return {
    ...prog,
    outcomes: safeJsonParse<string[]>(prog.outcomesJson, []),
    curriculum: safeJsonParse<{ title: string; detail: string }[]>(
      prog.curriculumJson,
      []
    ),
  };
}

export async function getPublicEvents() {
  const rows = await prisma.event.findMany({
    where: { status: { in: ["PLANNED", "OPEN", "CLOSED", "COMPLETED", "CANCELLED"] } },
    orderBy: { startAt: "asc" },
  });
  return rows.map((e) => ({
    ...e,
    outcomes: safeJsonParse<string[]>(e.outcomesJson, []),
  }));
}

export async function getPublicEventBySlug(slug: string) {
  const e = await prisma.event.findFirst({
    where: {
      slug,
      status: { in: ["PLANNED", "OPEN", "CLOSED", "COMPLETED", "CANCELLED"] },
    },
  });
  if (!e) return null;
  return {
    ...e,
    outcomes: safeJsonParse<string[]>(e.outcomesJson, []),
  };
}

export async function getPublishedArticles() {
  const rows = await prisma.article.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
  });
  return rows.map((a) => ({
    ...a,
    relatedResourceSlugs: safeJsonParse<string[]>(
      a.relatedResourceSlugsJson,
      []
    ),
  }));
}

export async function getPublishedArticleBySlug(slug: string) {
  const a = await prisma.article.findFirst({
    where: { slug, status: "PUBLISHED" },
  });
  if (!a) return null;
  return {
    ...a,
    relatedResourceSlugs: safeJsonParse<string[]>(
      a.relatedResourceSlugsJson,
      []
    ),
  };
}

export async function getPolicyBySlug(slug: string) {
  return prisma.siteContentRecord.findFirst({
    where: { slug, sectionKey: "policy", status: "PUBLISHED" },
  });
}

export function formatMinorPrice(
  minor: number | null | undefined,
  currency: string | null | undefined
): string | null {
  if (minor === null || minor === undefined || !currency) return null;
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: currency.toUpperCase(),
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(minor / 100);
  } catch {
    return `${currency.toUpperCase()} ${(minor / 100).toFixed(2)}`;
  }
}
