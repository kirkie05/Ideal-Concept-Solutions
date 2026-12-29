import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  canPublish,
  logAudit,
  requireApiStaff,
} from "@/lib/auth";
import { getSiteSettings } from "@/lib/content";
import { isAllowedExternalUrl, safeJsonParse } from "@/lib/validation";
import type { ContentTypeKey } from "../route";

async function findRecord(type: ContentTypeKey, id: string) {
  switch (type) {
    case "content":
      return prisma.siteContentRecord.findUnique({ where: { id } });
    case "services":
      return prisma.service.findUnique({ where: { id } });
    case "projects":
      return prisma.project.findUnique({ where: { id } });
    case "products":
      return prisma.product.findUnique({ where: { id } });
    case "training":
      return prisma.trainingProgramme.findUnique({
        where: { id },
        include: { cohorts: true },
      });
    case "events":
      return prisma.event.findUnique({ where: { id } });
    case "insights":
      return prisma.article.findUnique({ where: { id } });
  }
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ type: string; id: string }> }
) {
  const auth = await requireApiStaff(["OWNER_ADMIN", "EDITOR"]);
  if (auth.error) return auth.error;

  const { type, id } = await context.params;
  const record = await findRecord(type as ContentTypeKey, id);
  if (!record) {
    return NextResponse.json(
      { error: "This record is unavailable or you no longer have permission to view it." },
      { status: 404 }
    );
  }

  const revisions = await prisma.contentRevision.findMany({
    where: { entityType: type, entityId: id },
    orderBy: { version: "desc" },
  });

  return NextResponse.json({ ok: true, item: record, revisions });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ type: string; id: string }> }
) {
  const auth = await requireApiStaff(["OWNER_ADMIN", "EDITOR"]);
  if (auth.error) return auth.error;
  const staff = auth.staff;

  const { type, id } = await context.params;
  const existing = (await findRecord(type as ContentTypeKey, id)) as
    | ({ id: string; version: number; status: string } & Record<string, unknown>)
    | null;

  if (!existing) {
    return NextResponse.json({ error: "Record not found." }, { status: 404 });
  }

  const body = (await req.json()) as Record<string, unknown>;

  // Optimistic Concurrency Check (FR-16 & Screen 36 Conflict dialog)
  if (
    body.expectedVersion !== undefined &&
    Number(body.expectedVersion) !== existing.version
  ) {
    return NextResponse.json(
      {
        error: "A newer version has been saved.",
        conflict: true,
        latestVersion: existing.version,
        latest: existing,
      },
      { status: 409 }
    );
  }

  // Restore previous revision as a NEW version (Screen 48)
  if (body.action === "restore" && body.revisionId) {
    const rev = await prisma.contentRevision.findUnique({
      where: { id: String(body.revisionId) },
    });
    if (!rev || rev.entityId !== id || rev.entityType !== type) {
      return NextResponse.json({ error: "Revision not found." }, { status: 404 });
    }
    const snap = safeJsonParse<Record<string, unknown>>(rev.snapshotJson, {});
    const nextVersion = existing.version + 1;

    // Restoring sets status to DRAFT so it can be reviewed before publishing (Screen 48)
    let restored: Record<string, unknown>;
    switch (type as ContentTypeKey) {
      case "content":
        restored = await prisma.siteContentRecord.update({
          where: { id },
          data: {
            title: String(snap.title || existing.title),
            summary: String(snap.summary || ""),
            body: String(snap.body || ""),
            status: "DRAFT",
            version: nextVersion,
            updatedByName: staff.displayName,
          },
        });
        break;
      case "services":
        restored = await prisma.service.update({
          where: { id },
          data: {
            title: String(snap.title || existing.title),
            headline: String(snap.headline || ""),
            shortSummary: String(snap.shortSummary || ""),
            body: String(snap.body || ""),
            status: "DRAFT",
            version: nextVersion,
            updatedByName: staff.displayName,
          },
        });
        break;
      case "projects":
        restored = await prisma.project.update({
          where: { id },
          data: {
            title: String(snap.title || existing.title),
            exactRole: String(snap.exactRole || ""),
            summary: String(snap.summary || ""),
            assignment: String(snap.assignment || ""),
            contribution: String(snap.contribution || ""),
            status: "DRAFT",
            version: nextVersion,
            updatedByName: staff.displayName,
          },
        });
        break;
      case "products":
        restored = await prisma.product.update({
          where: { id },
          data: {
            title: String(snap.title || existing.title),
            summary: String(snap.summary || ""),
            description: String(snap.description || ""),
            status: "DRAFT",
            version: nextVersion,
            updatedByName: staff.displayName,
          },
        });
        break;
      case "training":
        restored = await prisma.trainingProgramme.update({
          where: { id },
          data: {
            title: String(snap.title || existing.title),
            summary: String(snap.summary || ""),
            status: "DRAFT",
            version: nextVersion,
            updatedByName: staff.displayName,
          },
        });
        break;
      case "events":
        restored = await prisma.event.update({
          where: { id },
          data: {
            title: String(snap.title || existing.title),
            summary: String(snap.summary || ""),
            introduction: String(snap.introduction || ""),
            status: "DRAFT",
            version: nextVersion,
            updatedByName: staff.displayName,
          },
        });
        break;
      case "insights":
        restored = await prisma.article.update({
          where: { id },
          data: {
            title: String(snap.title || existing.title),
            excerpt: String(snap.excerpt || ""),
            body: String(snap.body || ""),
            status: "DRAFT",
            version: nextVersion,
            updatedByName: staff.displayName,
          },
        });
        break;
    }

    await prisma.contentRevision.create({
      data: {
        entityType: type,
        entityId: id,
        version: nextVersion,
        snapshotJson: JSON.stringify(restored),
        changeSummary: `Restored from version ${rev.version}`,
        authorId: staff.id,
        authorName: staff.displayName,
      },
    });

    await logAudit({
      actorId: staff.id,
      actorEmail: staff.email,
      action: "RESTORE_REVISION",
      targetType: type,
      targetId: id,
      metadata: { restoredFromVersion: rev.version, newVersion: nextVersion },
    });

    return NextResponse.json({
      ok: true,
      item: restored,
      message: "A new revision has been created. Review it before publishing.",
    });
  }

  const nextStatus = String(body.status ?? existing.status);

  // RBAC: Editor cannot publish, archive, open or cancel (FR-16)
  const privilegedStatuses = ["PUBLISHED", "ARCHIVED", "OPEN", "CANCELLED"];
  if (
    nextStatus !== existing.status &&
    privilegedStatuses.includes(nextStatus) &&
    !canPublish(staff.role)
  ) {
    await logAudit({
      actorId: staff.id,
      actorEmail: staff.email,
      action: "PUBLISH_DENIED",
      targetType: type,
      targetId: id,
      outcome: "DENIED",
      metadata: { requestedStatus: nextStatus },
    });
    return NextResponse.json(
      {
        error:
          "Only Owner/Admin can publish or archive content. Submit for review instead.",
      },
      { status: 403 }
    );
  }

  const nextVersion = existing.version + 1;
  let updated: Record<string, unknown>;

  switch (type as ContentTypeKey) {
    case "content":
      updated = await prisma.siteContentRecord.update({
        where: { id },
        data: {
          title: String(body.title ?? existing.title),
          summary: String(body.summary ?? existing.summary),
          body: String(body.body ?? existing.body),
          seoTitle: String(body.seoTitle ?? existing.seoTitle),
          seoDescription: String(body.seoDescription ?? existing.seoDescription),
          canonicalUrl: String(body.canonicalUrl ?? existing.canonicalUrl),
          sourceNotes: String(body.sourceNotes ?? existing.sourceNotes),
          approvalNotes: String(body.approvalNotes ?? existing.approvalNotes),
          status: nextStatus,
          publishedAt:
            nextStatus === "PUBLISHED" ? new Date() : (existing.publishedAt as Date | null),
          version: nextVersion,
          updatedByName: staff.displayName,
        },
      });
      break;

    case "services":
      updated = await prisma.service.update({
        where: { id },
        data: {
          title: String(body.title ?? existing.title),
          headline: String(body.headline ?? existing.headline),
          shortSummary: String(body.shortSummary ?? existing.shortSummary),
          body: String(body.body ?? existing.body),
          ctaLabel: String(body.ctaLabel ?? existing.ctaLabel),
          enquiryCategory: String(body.enquiryCategory ?? existing.enquiryCategory),
          sourceNotes: String(body.sourceNotes ?? existing.sourceNotes),
          approvalNotes: String(body.approvalNotes ?? existing.approvalNotes),
          status: nextStatus,
          version: nextVersion,
          updatedByName: staff.displayName,
        },
      });
      break;

    case "projects": {
      const exactRole = String(body.exactRole ?? existing.exactRole).trim();
      if (nextStatus === "PUBLISHED" && !exactRole) {
        return NextResponse.json(
          { error: "Add an explicit engineering role before publishing." },
          { status: 400 }
        );
      }
      updated = await prisma.project.update({
        where: { id },
        data: {
          title: String(body.title ?? existing.title),
          category: String(body.category ?? existing.category),
          exactRole,
          artistOrOrg: String(body.artistOrOrg ?? existing.artistOrOrg),
          projectDate: String(body.projectDate ?? existing.projectDate),
          location: String(body.location ?? existing.location),
          summary: String(body.summary ?? existing.summary),
          assignment: String(body.assignment ?? existing.assignment),
          contribution: String(body.contribution ?? existing.contribution),
          projectNotes: String(body.projectNotes ?? existing.projectNotes),
          imageRightsStatus: String(
            body.imageRightsStatus ?? existing.imageRightsStatus
          ),
          sourceNotes: String(body.sourceNotes ?? existing.sourceNotes),
          approvalNotes: String(body.approvalNotes ?? existing.approvalNotes),
          status: nextStatus,
          version: nextVersion,
          updatedByName: staff.displayName,
        },
      });
      break;
    }

    case "products": {
      const availability = String(body.availability ?? existing.availability);
      const salesProvider = String(
        body.salesProvider ?? existing.salesProvider
      ).trim();
      const checkoutUrl = String(body.checkoutUrl ?? existing.checkoutUrl).trim();

      if (availability === "AVAILABLE") {
        const settings = await getSiteSettings();
        const hosts = safeJsonParse<string[]>(
          settings.approvedSalesHostsJson,
          ["selar.co", "selar.com"]
        );
        const check = isAllowedExternalUrl(checkoutUrl, hosts);
        if (!salesProvider || !check.valid) {
          return NextResponse.json(
            {
              error:
                "Add a sales provider and valid approved checkout URL before marking this product Available.",
            },
            { status: 400 }
          );
        }
      }

      updated = await prisma.product.update({
        where: { id },
        data: {
          title: String(body.title ?? existing.title),
          subtitle: String(body.subtitle ?? existing.subtitle),
          productType: String(body.productType ?? existing.productType),
          author: String(body.author ?? existing.author),
          edition: String(body.edition ?? existing.edition),
          tagline: String(body.tagline ?? existing.tagline),
          summary: String(body.summary ?? existing.summary),
          description: String(body.description ?? existing.description),
          intendedReaders: String(
            body.intendedReaders ?? existing.intendedReaders
          ),
          availability,
          salesProvider,
          checkoutUrl,
          priceMinor:
            body.priceMinor !== undefined
              ? body.priceMinor === "" || body.priceMinor === null
                ? null
                : Number(body.priceMinor)
              : (existing.priceMinor as number | null),
          currency: String(body.currency ?? existing.currency),
          priceVerifiedAt:
            body.priceMinor !== undefined && body.priceMinor !== ""
              ? new Date()
              : (existing.priceVerifiedAt as Date | null),
          productTerms: String(body.productTerms ?? existing.productTerms),
          sampleApproved:
            body.sampleApproved !== undefined
              ? Boolean(body.sampleApproved)
              : Boolean(existing.sampleApproved),
          rightsNotes: String(body.rightsNotes ?? existing.rightsNotes),
          status: nextStatus,
          version: nextVersion,
          updatedByName: staff.displayName,
        },
      });
      break;
    }

    case "training":
      updated = await prisma.trainingProgramme.update({
        where: { id },
        data: {
          title: String(body.title ?? existing.title),
          category: String(body.category ?? existing.category),
          tagline: String(body.tagline ?? existing.tagline),
          summary: String(body.summary ?? existing.summary),
          intendedParticipants: String(
            body.intendedParticipants ?? existing.intendedParticipants
          ),
          prerequisites: String(body.prerequisites ?? existing.prerequisites),
          deliveryNotes: String(body.deliveryNotes ?? existing.deliveryNotes),
          status: nextStatus,
          version: nextVersion,
          updatedByName: staff.displayName,
        },
      });
      break;

    case "events": {
      const startAt =
        body.startAt !== undefined
          ? body.startAt
            ? new Date(String(body.startAt))
            : null
          : (existing.startAt as Date | null);
      const format = String(body.format ?? existing.format).trim();
      const venueOrAccess = String(
        body.venueOrAccess ?? existing.venueOrAccess
      ).trim();
      const registrationUrl = String(
        body.registrationUrl ?? existing.registrationUrl
      ).trim();

      if (
        nextStatus === "OPEN" &&
        (!startAt || !format || !venueOrAccess || !registrationUrl)
      ) {
        return NextResponse.json(
          {
            error:
              "Add the required confirmed event details before opening registration.",
          },
          { status: 400 }
        );
      }

      updated = await prisma.event.update({
        where: { id },
        data: {
          title: String(body.title ?? existing.title),
          eventType: String(body.eventType ?? existing.eventType),
          summary: String(body.summary ?? existing.summary),
          introduction: String(body.introduction ?? existing.introduction),
          intendedParticipants: String(
            body.intendedParticipants ?? existing.intendedParticipants
          ),
          facilitators: String(body.facilitators ?? existing.facilitators),
          startAt,
          endAt:
            body.endAt !== undefined
              ? body.endAt
                ? new Date(String(body.endAt))
                : null
              : (existing.endAt as Date | null),
          timezone: String(body.timezone ?? existing.timezone),
          format,
          venueOrAccess,
          registrationUrl,
          registrationTerms: String(
            body.registrationTerms ?? existing.registrationTerms
          ),
          status: nextStatus,
          version: nextVersion,
          updatedByName: staff.displayName,
        },
      });
      break;
    }

    case "insights": {
      const articleBody = String(body.body ?? existing.body).trim();
      const author = String(body.author ?? existing.author).trim();
      if (nextStatus === "PUBLISHED" && (!articleBody || !author)) {
        return NextResponse.json(
          { error: "Add the approved article body and author before publishing." },
          { status: 400 }
        );
      }
      updated = await prisma.article.update({
        where: { id },
        data: {
          title: String(body.title ?? existing.title),
          category: String(body.category ?? existing.category),
          excerpt: String(body.excerpt ?? existing.excerpt),
          body: articleBody,
          author,
          figureCaptions: String(body.figureCaptions ?? existing.figureCaptions),
          approvalNotes: String(body.approvalNotes ?? existing.approvalNotes),
          publishedAt:
            nextStatus === "PUBLISHED"
              ? new Date()
              : (existing.publishedAt as Date | null),
          status: nextStatus,
          version: nextVersion,
          updatedByName: staff.displayName,
        },
      });
      break;
    }
  }

  await prisma.contentRevision.create({
    data: {
      entityType: type,
      entityId: id,
      version: nextVersion,
      snapshotJson: JSON.stringify(updated),
      changeSummary:
        String(body.changeSummary || "").trim() ||
        (nextStatus !== existing.status
          ? `Status changed from ${existing.status} to ${nextStatus}`
          : "Updated content record"),
      authorId: staff.id,
      authorName: staff.displayName,
    },
  });

  await logAudit({
    actorId: staff.id,
    actorEmail: staff.email,
    action:
      nextStatus !== existing.status
        ? `TRANSITION_${type.toUpperCase()}_${nextStatus}`
        : `UPDATE_${type.toUpperCase()}`,
    targetType: type,
    targetId: id,
    outcome: "SUCCESS",
  });

  return NextResponse.json({ ok: true, item: updated });
}
