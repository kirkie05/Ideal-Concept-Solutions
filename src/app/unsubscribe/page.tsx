import React from "react";
import { PublicShell } from "@/components/layout/PublicShell";
import { SubscriptionActionClient } from "@/components/forms/SubscriptionActionClient";

export const dynamic = "force-dynamic";

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token = "" } = await searchParams;
  return (
    <PublicShell showLearningList={false}>
      <section className="py-24 lg:py-36">
        <div className="ics-container">
          <SubscriptionActionClient mode="unsubscribe" token={token} />
        </div>
      </section>
    </PublicShell>
  );
}
