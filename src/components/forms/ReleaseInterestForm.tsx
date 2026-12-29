"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowUpRight, CheckCircle2 } from "lucide-react";

interface ReleaseInterestFormProps {
  sourceType: "PRODUCT" | "PROGRAMME" | "EVENT";
  sourceSlug: string;
  sourceTitle: string;
  heading?: string;
}

export function ReleaseInterestForm({
  sourceType,
  sourceSlug,
  sourceTitle,
  heading,
}: ReleaseInterestFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "accepted" | "error"
  >("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (!name.trim()) {
      setErrorMsg("Enter your name.");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg("Enter a valid email address.");
      return;
    }

    setStatus("submitting");
    try {
      const res = await fetch("/api/interest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          sourceType,
          sourceSlug,
          sourceTitle,
          marketingOptIn,
          websiteHoneypot: honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setErrorMsg(
          data.error || "We could not save your request. Please try again."
        );
        return;
      }
      setStatus("accepted");
      setName("");
      setEmail("");
      setMarketingOptIn(false);
    } catch {
      setStatus("error");
      setErrorMsg("We could not save your request. Please try again.");
    }
  }

  return (
    <div id="register-interest" className="daw-chassis p-8 sm:p-10 space-y-6">
      <div className="space-y-2">
        <p className="mono-kicker text-[#38e8ff]">[RELEASE NOTIFICATION]</p>
        <h3 className="display-sub text-[#f3f5f8]">
          {heading || `Hear when ${sourceTitle} is available.`}
        </h3>
        <p className="text-sm text-[#9aa7ba] max-w-xl">
          Leave your details to request a release notification for this
          resource.
        </p>
      </div>

      {status === "accepted" ? (
        <div
          role="status"
          className="border border-[#38e8ff]/40 bg-[#38e8ff]/5 p-6 flex items-start gap-3"
        >
          <CheckCircle2 className="h-5 w-5 text-[#38e8ff] shrink-0 mt-0.5" />
          <div>
            <p className="font-display font-bold text-lg text-[#f3f5f8]">
              Your request has been received.
            </p>
            <p className="text-sm text-[#9aa7ba] mt-1">
              Check your inbox for any confirmation step.
            </p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label
                htmlFor={`ri-name-${sourceSlug}`}
                className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2"
              >
                Name *
              </label>
              <input
                id={`ri-name-${sourceSlug}`}
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full bg-transparent border-b border-white/20 py-2.5 text-[#f3f5f8] placeholder:text-[#6c7a8e] focus:border-[#38e8ff] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor={`ri-email-${sourceSlug}`}
                className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2"
              >
                Email address *
              </label>
              <input
                id={`ri-email-${sourceSlug}`}
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-transparent border-b border-white/20 py-2.5 text-[#f3f5f8] placeholder:text-[#6c7a8e] focus:border-[#38e8ff] focus:outline-none"
              />
            </div>
          </div>

          <p className="text-xs text-[#6c7a8e]">
            We will use these details to process your notification request. Read
            our{" "}
            <Link href="/privacy" className="underline hover:text-[#f3f5f8]">
              Privacy Policy
            </Link>{" "}
            for more information.
          </p>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={marketingOptIn}
              onChange={(e) => setMarketingOptIn(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#38e8ff]"
            />
            <span className="text-sm text-[#9aa7ba]">
              I would also like to receive educational and promotional emails
              from Ideal Concept Solutions.
            </span>
          </label>

          {errorMsg && (
            <div role="alert" className="flex items-center gap-2 text-sm text-[#ff3b9a]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={status === "submitting"}
            className="daw-cta-primary disabled:opacity-60"
          >
            <span>
              {status === "submitting"
                ? "Submitting…"
                : "Request a Release Notification"}
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
          </button>
        </form>
      )}
    </div>
  );
}
