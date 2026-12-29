import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { logAudit, requireApiStaff } from "@/lib/auth";
import { ENQUIRY_STATUSES } from "@/lib/validation";

const ASSIGNEE_REQUIRED_STATUSES = [
  "ASSIGNED",
  "IN_PROGRESS",
  "AWAITING_CLIENT",
];

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiStaff(["OWNER_ADMIN", "OPERATIONS"]);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const enquiry = await prisma.enquiry.findUnique({
    where: { id },
    include: {
      assignedTo: { select: { id: true, displayName: true, email: true } },
      notes: {
        include: { author: { select: { displayName: true, role: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!enquiry) {
    return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, enquiry });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiStaff(["OWNER_ADMIN", "OPERATIONS"]);
  if (auth.error) return auth.error;
  const staff = auth.staff;

  const { id } = await context.params;
  const existing = await prisma.enquiry.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  }

  const body = (await req.json()) as {
    status?: string;
    assignedToId?: string | null;
    noteBody?: string;
  };

  if (body.noteBody !== undefined) {
    const trimmed = body.noteBody.trim();
    if (!trimmed) {
      return NextResponse.json(
        { error: "Enter an internal note before saving." },
        { status: 400 }
      );
    }
    const note = await prisma.enquiryNote.create({
      data: {
        enquiryId: id,
        authorId: staff.id,
        body: trimmed.slice(0, 3000),
      },
      include: { author: { select: { displayName: true, role: true } } },
    });

    await logAudit({
      actorId: staff.id,
      actorEmail: staff.email,
      action: "ADD_ENQUIRY_NOTE",
      targetType: "Enquiry",
      targetId: id,
    });

    return NextResponse.json({ ok: true, note, message: "Internal note added." });
  }

  const nextStatus = body.status ?? existing.status;
  const nextAssignee =
    body.assignedToId !== undefined ? body.assignedToId : existing.assignedToId;

  if (!(ENQUIRY_STATUSES as readonly string[]).includes(nextStatus)) {
    return NextResponse.json({ error: "Invalid enquiry status." }, { status: 400 });
  }

  // Enforce FR-18: require an assignee for Assigned and later active workflow states
  if (ASSIGNEE_REQUIRED_STATUSES.includes(nextStatus) && !nextAssignee) {
    return NextResponse.json(
      {
        error:
          "Assign a staff member before moving an enquiry to Assigned, In Progress, or Awaiting Client.",
      },
      { status: 400 }
    );
  }

  const updated = await prisma.enquiry.update({
    where: { id },
    data: {
      status: nextStatus,
      assignedToId: nextAssignee || null,
    },
    include: {
      assignedTo: { select: { id: true, displayName: true, email: true } },
    },
  });

  await logAudit({
    actorId: staff.id,
    actorEmail: staff.email,
    action: "UPDATE_ENQUIRY",
    targetType: "Enquiry",
    targetId: id,
    metadata: { status: nextStatus, assignedToId: nextAssignee },
  });

  return NextResponse.json({
    ok: true,
    enquiry: updated,
    message: "Enquiry updated.",
  });
}
