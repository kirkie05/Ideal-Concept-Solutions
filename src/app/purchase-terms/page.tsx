import React from "react";
import type { Metadata } from "next";
import { PolicyPageView } from "@/components/policy/PolicyPageView";
import { getPolicyBySlug } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Purchase Terms",
  description:
    "Information about product access, permitted use and the terms applicable to purchases.",
};

export default async function PurchaseTermsPage() {
  const rec = await getPolicyBySlug("purchase-terms");
  return (
    <PolicyPageView
      title={rec?.title || "Purchase Terms"}
      summary={
        rec?.summary ||
        "Information about product access, permitted use and the terms applicable to purchases."
      }
      body={rec?.body || ""}
      updatedAt={rec?.publishedAt || rec?.updatedAt || null}
    />
  );
}
