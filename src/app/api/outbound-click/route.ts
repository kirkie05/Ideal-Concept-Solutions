import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSiteSettings } from "@/lib/content";
import { isAllowedExternalUrl, safeJsonParse } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const { productSlug, sourcePath } = (await req.json()) as {
      productSlug?: string;
      sourcePath?: string;
    };

    if (!productSlug) {
      return NextResponse.json({ error: "Missing productSlug." }, { status: 400 });
    }

    const product = await prisma.product.findUnique({
      where: { slug: productSlug },
    });

    if (
      !product ||
      product.status !== "PUBLISHED" ||
      product.availability !== "AVAILABLE"
    ) {
      return NextResponse.json(
        { error: "This resource is not currently available for external purchase." },
        { status: 400 }
      );
    }

    const settings = await getSiteSettings();
    const allowedHosts = safeJsonParse<string[]>(
      settings.approvedSalesHostsJson,
      ["selar.co", "selar.com"]
    );

    const urlCheck = isAllowedExternalUrl(product.checkoutUrl, allowedHosts);
    if (!urlCheck.valid || !urlCheck.host) {
      return NextResponse.json(
        { error: "External purchase link is not configured with an approved provider." },
        { status: 400 }
      );
    }

    await prisma.outboundClick.create({
      data: {
        productId: product.id,
        productSlug: product.slug,
        provider: product.salesProvider || urlCheck.host,
        destinationHost: urlCheck.host,
        sourcePath: (sourcePath || "").slice(0, 200),
      },
    });

    return NextResponse.json({
      ok: true,
      checkoutUrl: product.checkoutUrl,
      provider: product.salesProvider || urlCheck.host,
    });
  } catch (err) {
    console.error("Outbound click error:", err);
    return NextResponse.json(
      { error: "Could not open external purchase page." },
      { status: 500 }
    );
  }
}
