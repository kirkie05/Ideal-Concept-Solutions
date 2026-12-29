import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "./db";
import { generateRawToken, hashToken } from "./tokens";

export const SESSION_COOKIE_NAME = "ics_staff_session";
export const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

export type StaffRole = "OWNER_ADMIN" | "EDITOR" | "OPERATIONS";

export interface AuthenticatedStaff {
  id: string;
  email: string;
  displayName: string;
  role: StaffRole;
  twoFactorEnabled: boolean;
  sessionId: string;
  verified: boolean;
}

export const ROLE_LABELS: Record<StaffRole, string> = {
  OWNER_ADMIN: "Owner/Admin",
  EDITOR: "Editor",
  OPERATIONS: "Operations",
};

export function canPublish(role: StaffRole): boolean {
  return role === "OWNER_ADMIN";
}

export function canEditContent(role: StaffRole): boolean {
  return role === "OWNER_ADMIN" || role === "EDITOR";
}

export function canManageEnquiries(role: StaffRole): boolean {
  return role === "OWNER_ADMIN" || role === "OPERATIONS";
}

export function canManageSettingsOrTeam(role: StaffRole): boolean {
  return role === "OWNER_ADMIN";
}

export function canExportData(role: StaffRole): boolean {
  return role === "OWNER_ADMIN";
}

export async function createStaffSession(
  userId: string,
  requireVerification = false
): Promise<{ rawToken: string; pendingCode?: string; expiresAt: Date }> {
  const rawToken = generateRawToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  const pendingCode = requireVerification
    ? String(Math.floor(100000 + Math.random() * 900000))
    : undefined;

  await prisma.session.create({
    data: {
      tokenHash,
      userId,
      verified: !requireVerification,
      pendingCode: pendingCode ? hashToken(pendingCode) : null,
      expiresAt,
    },
  });

  await prisma.staffUser.update({
    where: { id: userId },
    data: { lastSignInAt: new Date() },
  });

  return { rawToken, pendingCode, expiresAt };
}

export async function setSessionCookie(rawToken: string, expiresAt: Date) {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentStaff(options?: {
  allowUnverified?: boolean;
}): Promise<AuthenticatedStaff | null> {
  const store = await cookies();
  const rawToken = store.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  return getStaffByRawToken(rawToken, options);
}

export async function getStaffByRawToken(
  rawToken: string,
  options?: { allowUnverified?: boolean }
): Promise<AuthenticatedStaff | null> {
  const tokenHash = hashToken(rawToken);
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!session) return null;
  if (session.expiresAt < new Date()) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }
  if (!session.user.enabled) {
    return null;
  }
  if (!options?.allowUnverified && !session.verified) {
    return null;
  }

  return {
    id: session.user.id,
    email: session.user.email,
    displayName: session.user.displayName,
    role: session.user.role as StaffRole,
    twoFactorEnabled: session.user.twoFactorEnabled,
    sessionId: session.id,
    verified: session.verified,
  };
}

export async function requireApiStaff(
  allowedRoles?: StaffRole[]
): Promise<
  | { staff: AuthenticatedStaff; error: null }
  | { staff: null; error: NextResponse }
> {
  const staff = await getCurrentStaff();
  if (!staff) {
    return {
      staff: null,
      error: NextResponse.json(
        { error: "Authentication required. Your session may have expired." },
        { status: 401 }
      ),
    };
  }
  if (allowedRoles && !allowedRoles.includes(staff.role)) {
    await logAudit({
      actorId: staff.id,
      actorEmail: staff.email,
      action: "RBAC_DENIED",
      targetType: "API",
      outcome: "DENIED",
      metadata: { role: staff.role, required: allowedRoles },
    });
    return {
      staff: null,
      error: NextResponse.json(
        { error: "You do not have permission to perform this action." },
        { status: 403 }
      ),
    };
  }
  return { staff, error: null };
}

export async function logAudit(params: {
  actorId?: string | null;
  actorEmail?: string;
  action: string;
  targetType: string;
  targetId?: string;
  outcome?: "SUCCESS" | "DENIED" | "FAILURE";
  metadata?: Record<string, unknown>;
}) {
  try {
    await prisma.auditEvent.create({
      data: {
        actorId: params.actorId ?? null,
        actorEmail: params.actorEmail ?? "system",
        action: params.action,
        targetType: params.targetType,
        targetId: params.targetId ?? "",
        outcome: params.outcome ?? "SUCCESS",
        metadataJson: JSON.stringify(params.metadata ?? {}),
      },
    });
  } catch (err) {
    console.error("Failed to write audit event:", err);
  }
}
