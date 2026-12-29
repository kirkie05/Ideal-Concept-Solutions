import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { logAudit, requireApiStaff } from "@/lib/auth";
import { attemptEmailJob } from "@/lib/email";

export async function GET() {
  const auth = await requireApiStaff(["OWNER_ADMIN", "OPERATIONS"]);
  if (auth.error) return auth.error;

  const jobs = await prisma.emailJob.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ ok: true, items: jobs });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiStaff(["OWNER_ADMIN", "OPERATIONS"]);
  if (auth.error) return auth.error;
  const staff = auth.staff;

  const { jobId } = (await req.json()) as { jobId?: string };
  if (!jobId) {
    return NextResponse.json({ error: "Missing jobId." }, { status: 400 });
  }

  const existing = await prisma.emailJob.findUnique({ where: { id: jobId } });
  if (!existing) {
    return NextResponse.json({ error: "Delivery job not found." }, { status: 404 });
  }
  if (existing.status === "SENT") {
    return NextResponse.json(
      { error: "Completed notifications are not re-sent." },
      { status: 400 }
    );
  }

  // Allow retry even if previously RETRY_EXHAUSTED by incrementing maxAttempts
  if (existing.attempts >= existing.maxAttempts) {
    await prisma.emailJob.update({
      where: { id: jobId },
      data: { maxAttempts: existing.attempts + 1 },
    });
  }

  const updated = await attemptEmailJob(jobId);

  await logAudit({
    actorId: staff.id,
    actorEmail: staff.email,
    action: "RETRY_EMAIL_JOB",
    targetType: "EmailJob",
    targetId: jobId,
    metadata: { resultStatus: updated?.status },
  });

  return NextResponse.json({
    ok: true,
    job: updated,
    message: "The job has been queued for another attempt.",
  });
}
