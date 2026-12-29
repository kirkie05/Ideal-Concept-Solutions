import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { SignalHeading } from "@/components/motion/SignalHeading";
import { ProductPreviewModal } from "@/components/store/ProductPreviewModal";
import { ReleaseInterestForm } from "@/components/forms/ReleaseInterestForm";
import { ProductPurchaseButton } from "@/components/store/ProductPurchaseButton";
import { formatMinorPrice, getProductBySlug } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const prod = await getProductBySlug(slug);
  if (!prod) return { title: "Resource Not Found" };
  return {
    title: prod.title,
    description: prod.summary,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  // Screen 31 — Resource Unavailable / Archived state
  if (product.availability === "ARCHIVED") {
    return (
      <PublicShell>
        <section className="py-24 lg:py-36">
          <div className="ics-container max-w-3xl space-y-6">
            <SignalHeading as="h1" kicker="STORE / ARCHIVED">
              This resource is not currently available.
            </SignalHeading>
            <p className="text-lg text-[#9aa7ba]">
              Explore our other publications or contact us for more information.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link href="/store" className="daw-cta-primary">
                <span>Browse Resources</span>
                <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
              </Link>
              <Link href="/contact?category=Products" className="daw-cta-secondary">
                <span>Contact Us</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </PublicShell>
    );
  }

  const formattedPrice = formatMinorPrice(product.priceMinor, product.currency);
  const canPurchase =
    product.availability === "AVAILABLE" && Boolean(product.checkoutUrl);
  const canPreview = product.sampleApproved && product.samplePages.length > 0;
  const previewLabel =
    product.slug === "mixing-fundamentals"
      ? "Preview the Handbook"
      : product.slug === "stage-first"
      ? "Preview This Issue"
      : "Preview Sample";

  return (
    <PublicShell>
      {/* Hero */}
      <section className="py-20 lg:py-32">
        <div className="ics-container space-y-8">
          <Link
            href="/store"
            className="inline-flex items-center gap-2 mono-kicker text-[11px] text-[#9aa7ba] hover:text-[#38e8ff]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Store</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7 space-y-6">
              <SignalHeading
                as="h1"
                kicker={`STORE / ${product.productType.toUpperCase()}`}
              >
                {product.title}
              </SignalHeading>

              <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-[#9aa7ba]">
                <span>By {product.author}</span>
                {product.edition && (
                  <>
                    <span className="text-white/25">·</span>
                    <span>{product.edition}</span>
                  </>
                )}
                <span className="text-white/25">·</span>
                <span className="text-[#38e8ff]">
                  {product.availability.replace("_", " ")}
                </span>
              </div>

              <h2 className="display-sub text-[#f3f5f8] pt-2">
                {product.tagline}
              </h2>

              <p className="prose-measure text-lg text-[#9aa7ba] leading-relaxed">
                {product.description}
              </p>

              {formattedPrice && (
                <p className="font-display font-extrabold text-3xl text-[#38e8ff]">
                  {formattedPrice}
                </p>
              )}

              {/* Honest Availability Actions (FR-06 & FR-08) */}
              <div className="flex flex-wrap items-start gap-4 pt-3">
                {canPurchase && (
                  <ProductPurchaseButton
                    productSlug={product.slug}
                    providerLabel={product.salesProvider || "Selar"}
                    buttonLabel={
                      product.slug === "stage-first"
                        ? "Buy This Issue"
                        : `Buy on ${product.salesProvider || "Selar"}`
                    }
                  />
                )}

                {canPreview && (
                  <ProductPreviewModal
                    productTitle={product.title}
                    triggerLabel={previewLabel}
                    pages={product.samplePages}
                  />
                )}

                {!canPurchase && (
                  <a
                    href="#register-interest"
                    data-cursor="NOTIFY"
                    className="daw-cta-secondary"
                  >
                    <span>Register Your Interest</span>
                    <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
                  </a>
                )}
              </div>
            </div>

            {/* Right Minimal Technical Spec Card */}
            <div className="lg:col-span-5">
              <div className="daw-chassis p-8 space-y-6">
                <p className="mono-kicker text-[#38e8ff]">[RESOURCE DETAILS]</p>
                <dl className="divide-y divide-white/[0.08] text-sm">
                  <div className="py-3.5 flex justify-between gap-4">
                    <dt className="font-mono text-xs text-[#6c7a8e] uppercase">
                      Format
                    </dt>
                    <dd className="text-[#f3f5f8] text-right">
                      {product.productType}
                    </dd>
                  </div>
                  <div className="py-3.5 flex justify-between gap-4">
                    <dt className="font-mono text-xs text-[#6c7a8e] uppercase">
                      Author
                    </dt>
                    <dd className="text-[#f3f5f8] text-right">
                      {product.author}
                    </dd>
                  </div>
                  {product.edition && (
                    <div className="py-3.5 flex justify-between gap-4">
                      <dt className="font-mono text-xs text-[#6c7a8e] uppercase">
                        Edition
                      </dt>
                      <dd className="text-[#f3f5f8] text-right">
                        {product.edition}
                      </dd>
                    </div>
                  )}
                  <div className="py-3.5 flex justify-between gap-4">
                    <dt className="font-mono text-xs text-[#6c7a8e] uppercase">
                      Availability
                    </dt>
                    <dd className="text-[#38e8ff] font-mono text-xs text-right">
                      {product.availability.replace("_", " ")}
                    </dd>
                  </div>
                </dl>

                {product.productTerms && (
                  <p className="text-xs text-[#6c7a8e] leading-relaxed border-t border-white/[0.08] pt-4">
                    {product.productTerms}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Inside the Resource / Contents */}
      {product.contents.length > 0 && (
        <section className="ics-section bg-[#080b10]">
          <div className="ics-container space-y-12">
            <SignalHeading as="h2" kicker="[CONTENTS]">
              {product.productType === "Journal"
                ? "In this issue."
                : "Inside the handbook."}
            </SignalHeading>
            <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {product.contents.map((item, idx) => (
                <div
                  key={idx}
                  className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                >
                  <div className="lg:col-span-5">
                    <h3 className="font-display font-bold text-2xl text-[#f3f5f8]">
                      {item.part}
                    </h3>
                  </div>
                  <div className="lg:col-span-7">
                    <p className="text-base sm:text-lg text-[#9aa7ba] leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Highlights & Intended Readers */}
      <section className="ics-section">
        <div className="ics-container grid grid-cols-1 lg:grid-cols-12 gap-12">
          {product.highlights.length > 0 && (
            <div className="lg:col-span-7 space-y-6">
              <h2 className="display-sub text-[#f3f5f8]">
                What you will explore
              </h2>
              <ul className="space-y-4">
                {product.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-4 text-lg text-[#9aa7ba]">
                    <span className="font-mono text-xs text-[#38e8ff] pt-1.5">
                      0{i + 1}
                    </span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="lg:col-span-5 space-y-6">
            <h2 className="display-sub text-[#f3f5f8]">Who it is for</h2>
            <p className="text-lg text-[#9aa7ba] leading-relaxed">
              {product.intendedReaders}
            </p>
            <div className="border-t border-white/[0.08] pt-6 space-y-4">
              <h3 className="font-display font-bold text-xl text-[#f3f5f8]">
                Bring the ideas into your team&apos;s practice.
              </h3>
              <p className="text-sm text-[#9aa7ba]">
                Discuss organisational training or team access built around this
                resource.
              </p>
              <Link
                href={`/contact?category=Training&source=product:${product.slug}`}
                className="daw-cta-secondary"
              >
                <span>
                  {product.slug === "stage-first"
                    ? "Explore Related Training"
                    : "Discuss Team Learning"}
                </span>
                <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Screen 13 — Release Interest Form (when not yet available for checkout) */}
      {!canPurchase && (
        <section className="ics-section bg-[#070a0f]">
          <div className="ics-container max-w-4xl">
            <ReleaseInterestForm
              sourceType="PRODUCT"
              sourceSlug={product.slug}
              sourceTitle={product.title}
            />
          </div>
        </section>
      )}
    </PublicShell>
  );
}
