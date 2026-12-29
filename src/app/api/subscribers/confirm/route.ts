import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifySubscriberToken } from "@/lib/tokens";

export async function POST(req: NextRequest) {
  try {
    const { token } = (await req.json()) as { token?: string };
    if (!token) {
      return NextResponse.json(
        { error: "This link is no longer valid." },
        { status: 400 }
      );
    }

    const payload = verifySubscriberToken(token, "confirm");
    if (!payload) {
      return NextResponse.json(
        { error: "This link is no longer valid." },
        { status: 400 }
      );
    }

    const sub = await prisma.subscriber.findUnique({
      where: { id: payload.subId },
    });
    if (!sub || sub.normalizedEmail !== payload.email) {
      return NextResponse.json(
        { error: "This link is no longer valid." },
        { status: 404 }
      );
    }

    await prisma.subscriber.update({
      where: { id: sub.id },
      data: {
        status: "ACTIVE",
        confirmedAt: new Date(),
        unsubscribedAt: null,
      },
    });

    return NextResponse.json({ ok: true, status: "ACTIVE" });
  } catch {
    return NextResponse.json(
      { error: "This link is no longer valid." },
      { status: 500 }
    );
  }
}
