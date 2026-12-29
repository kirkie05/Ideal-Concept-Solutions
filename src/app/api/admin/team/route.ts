import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { logAudit, requireApiStaff } from "@/lib/auth";
import { hashPassword } from "@/lib/tokens";
import { normalizeEmail } from "@/lib/validation";

const VALID_ROLES = ["OWNER_ADMIN", "EDITOR", "OPERATIONS"];

export async function GET() {
  const auth = await requireApiStaff(["OWNER_ADMIN"]);
  if (auth.error) return auth.error;

  const users = await prisma.staffUser.findMany({
    select: {
      id: true,
      email: true,
      displayName: true,
      role: true,
      enabled: true,
      twoFactorEnabled: true,
      lastSignInAt: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ ok: true, items: users });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiStaff(["OWNER_ADMIN"]);
  if (auth.error) return auth.error;
  const staff = auth.staff;

  const { email, displayName, role, password } = (await req.json()) as {
    email?: string;
    displayName?: string;
    role?: string;
    password?: string;
  };

  if (!email || !displayName || !password || password.length < 10) {
    return NextResponse.json(
      {
        error:
          "Name, valid email, and a password of at least 10 characters are required.",
      },
      { status: 400 }
    );
  }
  if (!role || !VALID_ROLES.includes(role)) {
    return NextResponse.json({ error: "Select a valid role." }, { status: 400 });
  }

  try {
    const created = await prisma.staffUser.create({
      data: {
        email: normalizeEmail(email),
        displayName: displayName.trim(),
        role,
        passwordHash: hashPassword(password),
        enabled: true,
      },
      select: {
        id: true,
        email: true,
        displayName: true,
        role: true,
        enabled: true,
      },
    });

    await logAudit({
      actorId: staff.id,
      actorEmail: staff.email,
      action: "CREATE_STAFF_USER",
      targetType: "StaffUser",
      targetId: created.id,
      metadata: { role },
    });

    return NextResponse.json({ ok: true, user: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "A staff member with that email already exists." },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiStaff(["OWNER_ADMIN"]);
  if (auth.error) return auth.error;
  const staff = auth.staff;

  const { id, role, enabled } = (await req.json()) as {
    id?: string;
    role?: string;
    enabled?: boolean;
  };
  if (!id) {
    return NextResponse.json({ error: "Staff ID required." }, { status: 400 });
  }

  const target = await prisma.staffUser.findUnique({ where: { id } });
  if (!target) {
    return NextResponse.json({ error: "Staff member not found." }, { status: 404 });
  }

  // Never allow removing/disabling/demoting the final active Owner (Screen 47)
  if (target.role === "OWNER_ADMIN" && target.enabled) {
    const activeOwners = await prisma.staffUser.count({
      where: { role: "OWNER_ADMIN", enabled: true },
    });
    const wouldLoseOwner =
      enabled === false || (role !== undefined && role !== "OWNER_ADMIN");
    if (activeOwners <= 1 && wouldLoseOwner) {
      return NextResponse.json(
        {
          error:
            "Cannot disable or demote the final active Owner/Admin without first transferring ownership.",
        },
        { status: 400 }
      );
    }
  }

  const updated = await prisma.staffUser.update({
    where: { id },
    data: {
      ...(role && VALID_ROLES.includes(role) ? { role } : {}),
      ...(enabled !== undefined ? { enabled } : {}),
    },
    select: {
      id: true,
      email: true,
      displayName: true,
      role: true,
      enabled: true,
      lastSignInAt: true,
    },
  });

  // If disabled, immediately revoke active sessions (PRD Section 16: User loses admin access)
  if (enabled === false) {
    await prisma.session.deleteMany({ where: { userId: id } });
  }

  await logAudit({
    actorId: staff.id,
    actorEmail: staff.email,
    action: "UPDATE_STAFF_ACCESS",
    targetType: "StaffUser",
    targetId: id,
    metadata: { role: updated.role, enabled: updated.enabled },
  });

  return NextResponse.json({ ok: true, user: updated });
}
