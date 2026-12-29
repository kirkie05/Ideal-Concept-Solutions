import React from "react";
import type { Metadata } from "next";
import { PolicyPageView } from "@/components/policy/PolicyPageView";
import { getPolicyBySlug } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Ideal Concept Solutions handles personal information collected through this website.",
};

export default async function PrivacyPage() {
  const rec = await getPolicyBySlug("privacy");
  return (
    <PolicyPageView
      title={rec?.title || "Privacy Policy"}
      summary={
        rec?.summary ||
        "How Ideal Concept Solutions handles personal information collected through this website."
      }
      body={rec?.body || ""}
      updatedAt={rec?.publishedAt || rec?.updatedAt || null}
    />
  );
}
