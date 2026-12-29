"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowUpRight, CheckCircle2 } from "lucide-react";

interface SubscriptionActionClientProps {
  mode: "confirm" | "unsubscribe";
  token: string;
}

export function SubscriptionActionClient({
  mode,
  token,
}: SubscriptionActionClientProps) {
  const [state, setState] = useState<
    "ready" | "working" | "done" | "invalid"
  >(token ? "ready" : "invalid");

  async function handleAction() {
    setState("working");
    try {
      const endpoint =
        mode === "confirm"
          ? "/api/subscribers/confirm"
          : "/api/subscribers/unsubscribe";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      if (!res.ok) {
        setState("invalid");
        return;
      }
      setState("done");
    } catch {
      setState("invalid");
    }
  }

  if (state === "invalid") {
    return (
      <div className="daw-chassis p-8 sm:p-12 space-y-6 max-w-2xl">
        <div className="flex items-center gap-2.5 text-[#ff3b9a]">
          <AlertCircle className="h-5 w-5" />
          <span className="mono-kicker">INVALID OR EXPIRED LINK</span>
        </div>
        <h1 className="display-sub text-[#f3f5f8]">
          This link is no longer valid.
        </h1>
        <p className="text-base text-[#9aa7ba] leading-relaxed">
          Request a new confirmation link or contact us if you need help with
          your email preferences.
        </p>
        <div className="flex flex-wrap gap-4 pt-2">
          <Link href="/" className="daw-cta-primary">
            <span>Request a New Link</span>
            <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
          </Link>
          <Link href="/contact" className="daw-cta-secondary">
            <span>Contact Us</span>
          </Link>
        </div>
      </div>
    );
  }

  if (state === "done") {
    return (
      <div className="daw-chassis p-8 sm:p-12 space-y-6 max-w-2xl border-[#38e8ff]/40">
        <div className="flex items-center gap-2.5 text-[#38e8ff]">
          <CheckCircle2 className="h-5 w-5" />
          <span className="mono-kicker">
            {mode === "confirm" ? "SUBSCRIPTION CONFIRMED" : "UNSUBSCRIBED"}
          </span>
        </div>
        <h1 className="display-sub text-[#f3f5f8]">
          {mode === "confirm"
            ? "You're on the learning list."
            : "You have been unsubscribed."}
        </h1>
        <p className="text-base text-[#9aa7ba] leading-relaxed">
          {mode === "confirm"
            ? "You can now receive publication updates, training announcements and selected practical insights. You can unsubscribe at any time."
            : "You will no longer receive learning-list emails at this address."}
        </p>
        <div className="pt-2">
          <Link
            href={mode === "confirm" ? "/store" : "/"}
            className="daw-cta-primary"
          >
            <span>
              {mode === "confirm" ? "Explore Resources" : "Back to Home"}
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="daw-chassis p-8 sm:p-12 space-y-6 max-w-2xl">
      <p className="mono-kicker text-[#38e8ff]">
        {mode === "confirm" ? "[EMAIL PREFERENCES]" : "[UNSUBSCRIBE]"}
      </p>
      <h1 className="display-sub text-[#f3f5f8]">
        {mode === "confirm"
          ? "Confirm your subscription."
          : "Unsubscribe from learning updates?"}
      </h1>
      <p className="text-base text-[#9aa7ba] leading-relaxed">
        {mode === "confirm"
          ? "Confirm that you would like to receive learning updates from Ideal Concept Solutions."
          : "You will stop receiving educational and promotional emails from Ideal Concept Solutions. This does not affect messages about an enquiry you have submitted."}
      </p>
      <button
        type="button"
        disabled={state === "working"}
        onClick={handleAction}
        className="daw-cta-primary"
      >
        <span>
          {state === "working"
            ? "Processing…"
            : mode === "confirm"
            ? "Confirm Subscription"
            : "Unsubscribe"}
        </span>
        <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
      </button>
    </div>
  );
}
