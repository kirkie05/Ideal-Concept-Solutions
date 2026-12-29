import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { canPublish, logAudit, requireApiStaff } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const auth = await requireApiStaff(["OWNER_ADMIN", "EDITOR"]);
  if (auth.error) return auth.error;
  const staff = auth.staff;

  const body = (await req.json()) as Record<string, unknown>;
  const programmeId = String(body.programmeId || "");
  const name = String(body.name || "").trim();
  const status = String(body.status || "PLANNED");

  if (!programmeId || !name) {
    return NextResponse.json(
      { error: "Programme and cohort name are required." },
      { status: 400 }
    );
  }

  if (status === "OPEN" && !canPublish(staff.role)) {
    return NextResponse.json(
      { error: "Only Owner/Admin can open cohort registration." },
      { status: 403 }
    );
  }

  if (
    status === "OPEN" &&
    (!body.startAt || !body.deliveryFormat || !body.externalRegistrationUrl)
  ) {
    return NextResponse.json(
      {
        error:
          "Complete the confirmed schedule, delivery details and registration method before opening registration.",
      },
      { status: 400 }
    );
  }

  const cohort = await prisma.cohort.create({
    data: {
      programmeId,
      name,
      startAt: body.startAt ? new Date(String(body.startAt)) : null,
      endAt: body.endAt ? new Date(String(body.endAt)) : null,
      timezone: String(body.timezone || "Africa/Lagos (WAT)"),
      deliveryFormat: String(body.deliveryFormat || ""),
      venueOrAccess: String(body.venueOrAccess || ""),
      feeMinor: body.feeMinor ? Number(body.feeMinor) : null,
      currency: String(body.currency || ""),
      externalRegistrationUrl: String(body.externalRegistrationUrl || ""),
      participationTerms: String(body.participationTerms || ""),
      status,
    },
  });

  await logAudit({
    actorId: staff.id,
    actorEmail: staff.email,
    action: "CREATE_COHORT",
    targetType: "Cohort",
    targetId: cohort.id,
  });

  return NextResponse.json({ ok: true, cohort }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiStaff(["OWNER_ADMIN", "EDITOR"]);
  if (auth.error) return auth.error;
  const staff = auth.staff;

  const body = (await req.json()) as Record<string, unknown>;
  const id = String(body.id || "");
  const status = String(body.status || "");
  if (!id) {
    return NextResponse.json({ error: "Cohort ID required." }, { status: 400 });
  }

  if (["OPEN", "CLOSED", "CANCELLED"].includes(status) && !canPublish(staff.role)) {
    return NextResponse.json(
      { error: "Only Owner/Admin can change public cohort registration state." },
      { status: 403 }
    );
  }

  const cohort = await prisma.cohort.update({
    where: { id },
    data: {
      ...(body.name ? { name: String(body.name) } : {}),
      ...(status ? { status } : {}),
      ...(body.deliveryFormat !== undefined
        ? { deliveryFormat: String(body.deliveryFormat) }
        : {}),
      ...(body.venueOrAccess !== undefined
        ? { venueOrAccess: String(body.venueOrAccess) }
        : {}),
      ...(body.externalRegistrationUrl !== undefined
        ? { externalRegistrationUrl: String(body.externalRegistrationUrl) }
        : {}),
    },
  });

  await logAudit({
    actorId: staff.id,
    actorEmail: staff.email,
    action: "UPDATE_COHORT",
    targetType: "Cohort",
    targetId: cohort.id,
  });

  return NextResponse.json({ ok: true, cohort });
}
