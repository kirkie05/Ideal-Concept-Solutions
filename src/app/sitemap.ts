import type { MetadataRoute } from "next";
import {
  getPublicEvents,
  getPublicProducts,
  getPublishedArticles,
  getPublishedProgrammes,
  getPublishedProjects,
  getPublishedServices,
} from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const staticRoutes = [
    "",
    "/services",
    "/studio-grade-1",
    "/store",
    "/training",
    "/projects",
    "/about",
    "/about/david-joshua-owulo",
    "/insights",
    "/partnerships",
    "/events",
    "/contact",
    "/privacy",
    "/terms",
    "/purchase-terms",
  ].map((p) => ({
    url: `${baseUrl}${p}`,
    lastModified: new Date(),
  }));

  const [services, products, projects, programmes, events, articles] =
    await Promise.all([
      getPublishedServices(),
      getPublicProducts(),
      getPublishedProjects(),
      getPublishedProgrammes(),
      getPublicEvents(),
      getPublishedArticles(),
    ]);

  return [
    ...staticRoutes,
    ...services.map((s) => ({
      url: `${baseUrl}/services/${s.slug}`,
      lastModified: s.updatedAt,
    })),
    ...products.map((p) => ({
      url: `${baseUrl}/store/${p.slug}`,
      lastModified: p.updatedAt,
    })),
    ...projects.map((p) => ({
      url: `${baseUrl}/projects/${p.slug}`,
      lastModified: p.updatedAt,
    })),
    ...programmes.map((p) => ({
      url: `${baseUrl}/training/${p.slug}`,
      lastModified: p.updatedAt,
    })),
    ...events.map((e) => ({
      url: `${baseUrl}/events/${e.slug}`,
      lastModified: e.updatedAt,
    })),
    ...articles.map((a) => ({
      url: `${baseUrl}/insights/${a.slug}`,
      lastModified: a.updatedAt,
    })),
  ];
}
