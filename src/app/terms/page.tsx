import React from "react";
import type { Metadata } from "next";
import { PolicyPageView } from "@/components/policy/PolicyPageView";
import { getPolicyBySlug } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The terms that apply when using this website.",
};

export default async function TermsPage() {
  const rec = await getPolicyBySlug("terms");
  return (
    <PolicyPageView
      title={rec?.title || "Terms of Use"}
      summary={rec?.summary || "The terms that apply when using this website."}
      body={rec?.body || ""}
      updatedAt={rec?.publishedAt || rec?.updatedAt || null}
    />
  );
}
