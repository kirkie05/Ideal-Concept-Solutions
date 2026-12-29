"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, AlertCircle } from "lucide-react";

interface LearningListModuleProps {
  source?: string;
  compact?: boolean;
}

export function LearningListModule({
  source = "learning-list",
  compact = false,
}: LearningListModuleProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "accepted" | "already_active" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [devConfirmUrl, setDevConfirmUrl] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");
    setDevConfirmUrl(null);

    if (!email.trim()) {
      setErrorMessage("Enter a valid email address.");
      return;
    }
    if (!consent) {
      setErrorMessage(
        "Please confirm you would like to receive emails from Ideal Concept Solutions."
      );
      return;
    }

    setStatus("submitting");
    try {
      const res = await fetch("/api/subscribers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          consentAccepted: consent,
          source,
          websiteHoneypot: honeypot,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setErrorMessage(
          data.error || "We could not complete your request. Please try again."
        );
        return;
      }

      if (data.status === "already_active") {
        setStatus("already_active");
        return;
      }

      setStatus("accepted");
      if (data.devConfirmationPath) {
        setDevConfirmUrl(data.devConfirmationPath);
      }
      setName("");
      setEmail("");
      setConsent(false);
    } catch {
      setStatus("error");
      setErrorMessage("We could not complete your request. Please try again.");
    }
  }

  return (
    <div
      className={`border-t border-white/[0.08] ${
        compact ? "py-12" : "py-20 lg:py-28"
      }`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-5 space-y-4">
          <p className="mono-kicker text-[#38e8ff]">[LEARNING LIST]</p>
          <h2 className="display-sub text-[#f3f5f8]">
            Keep learning. Stay connected.
          </h2>
          <p className="text-[#9aa7ba] text-base leading-relaxed max-w-md">
            Receive publication updates, training announcements and selected
            practical insights from Ideal Concept Solutions.
          </p>
        </div>

        <div className="lg:col-span-7">
          {status === "accepted" ? (
            <div className="daw-chassis p-8 space-y-4" role="status">
              <div className="flex items-start gap-3 text-[#38e8ff]">
                <CheckCircle2 className="h-5 w-5 mt-0.5 shrink-0" />
                <div>
                  <p className="font-display font-bold text-xl text-[#f3f5f8]">
                    Check your inbox to confirm your subscription.
                  </p>
                  <p className="text-sm text-[#9aa7ba] mt-1">
                    Confirming your email keeps our learning list intentional
                    and consent-verified.
                  </p>
                </div>
              </div>
              {devConfirmUrl && (
                <div className="border border-[#38e8ff]/30 bg-[#38e8ff]/5 p-4 text-xs font-mono text-[#9aa7ba]">
                  <span className="text-[#38e8ff] block mb-1">
                    LOCAL OUTBOX PREVIEW LINK:
                  </span>
                  <Link
                    href={devConfirmUrl}
                    className="underline text-[#f3f5f8] hover:text-[#38e8ff]"
                  >
                    Open confirmation screen →
                  </Link>
                </div>
              )}
            </div>
          ) : status === "already_active" ? (
            <div className="daw-chassis p-8" role="status">
              <p className="font-display font-bold text-xl text-[#f3f5f8]">
                This email address is already subscribed.
              </p>
              <p className="text-sm text-[#9aa7ba] mt-2">
                You are already confirmed on the Ideal Concept Solutions
                learning list.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {/* Honeypot field */}
              <input
                type="text"
                name="website"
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
                    htmlFor={`ll-name-${source}`}
                    className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2"
                  >
                    Name
                  </label>
                  <input
                    id={`ll-name-${source}`}
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    maxLength={120}
                    className="w-full bg-transparent border-b border-white/20 py-3 text-[#f3f5f8] placeholder:text-[#6c7a8e] focus:border-[#38e8ff] focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`ll-email-${source}`}
                    className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2"
                  >
                    Email address *
                  </label>
                  <input
                    id={`ll-email-${source}`}
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    maxLength={254}
                    className="w-full bg-transparent border-b border-white/20 py-3 text-[#f3f5f8] placeholder:text-[#6c7a8e] focus:border-[#38e8ff] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#38e8ff] rounded-none"
                />
                <span className="text-sm text-[#9aa7ba] leading-relaxed">
                  I would like to receive educational and promotional emails
                  from Ideal Concept Solutions. I can unsubscribe at any time.
                </span>
              </label>

              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-center gap-2 text-sm text-[#ff3b9a]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-6">
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  data-cursor="JOIN"
                  className="daw-cta-primary disabled:opacity-60"
                >
                  <span>
                    {status === "submitting"
                      ? "Submitting…"
                      : "Join the Learning List"}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
                </button>
                <span className="text-xs text-[#6c7a8e]">
                  Read our{" "}
                  <Link
                    href="/privacy"
                    className="underline hover:text-[#f3f5f8]"
                  >
                    Privacy Policy
                  </Link>
                  .
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
