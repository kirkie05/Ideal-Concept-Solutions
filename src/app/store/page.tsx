import React from "react";
import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { SignalHeading } from "@/components/motion/SignalHeading";
import { StoreCatalogClient } from "@/components/store/StoreCatalogClient";
import { getPublicProducts } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Store — Publications & Resources",
  description:
    "Books, technical journals and learning resources for engineers who want to understand their decisions and improve their craft.",
};

export default async function StorePage() {
  const products = await getPublicProducts();

  return (
    <PublicShell>
      <section className="py-20 lg:py-32">
        <div className="ics-container space-y-16">
          <div className="space-y-6">
            <SignalHeading as="h1" kicker="[01] PUBLICATIONS & RESOURCES">
              Practical knowledge for
              <br />
              the next soundcheck.
            </SignalHeading>
            <p className="prose-measure text-lg sm:text-xl text-[#9aa7ba] leading-relaxed">
              Books, technical journals and learning resources for engineers who
              want to understand their decisions and improve their craft.
            </p>
          </div>

          <StoreCatalogClient products={products} />
        </div>
      </section>
    </PublicShell>
  );
}
