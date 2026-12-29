"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { COLLABORATION_TYPES, ENQUIRY_CATEGORIES } from "@/lib/validation";

interface EnquiryFormProps {
  mode?: "contact" | "partnership";
  initialCategory?: string;
  sourceEntityType?: string;
  sourceEntityId?: string;
}

function generateDedupKey() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `enq-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function EnquiryForm({
  mode = "contact",
  initialCategory = "",
  sourceEntityType = "",
  sourceEntityId = "",
}: EnquiryFormProps) {
  const isPartnership = mode === "partnership";

  const [dedupKey, setDedupKey] = useState("");
  const [name, setName] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState(
    isPartnership
      ? "Partnership"
      : (ENQUIRY_CATEGORIES as readonly string[]).includes(initialCategory)
      ? initialCategory
      : ""
  );
  const [collaborationType, setCollaborationType] = useState<string>(
    isPartnership ? COLLABORATION_TYPES[0] : ""
  );
  const [location, setLocation] = useState("");
  const [proposedTiming, setProposedTiming] = useState("");
  const [indicativeBudget, setIndicativeBudget] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<
    "idle" | "submitting" | "accepted" | "error"
  >("idle");
  const [serverError, setServerError] = useState("");
  const [acceptedId, setAcceptedId] = useState<string | null>(null);

  useEffect(() => {
    setDedupKey(generateDedupKey());
  }, []);

  useEffect(() => {
    if (
      !isPartnership &&
      initialCategory &&
      (ENQUIRY_CATEGORIES as readonly string[]).includes(initialCategory)
    ) {
      setCategory(initialCategory);
    }
  }, [initialCategory, isPartnership]);

  function validateClient() {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Enter your name.";
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = "Enter a valid email address.";
    }
    if (!category) errs.category = "Select an enquiry type.";
    if (!message.trim()) {
      errs.message = "Tell us how we can help.";
    } else if (message.trim().length > 5000) {
      errs.message =
        "Your message is too long. Please shorten it and try again.";
    }
    if (isPartnership && !organisation.trim()) {
      errs.organisation = "Enter your organisation.";
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError("");
    if (!validateClient()) return;

    setStatus("submitting");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dedupKey: dedupKey || generateDedupKey(),
          name,
          organisation,
          email,
          phone,
          category: isPartnership ? "Partnership" : category,
          collaborationType: isPartnership ? collaborationType : "",
          location,
          proposedTiming,
          indicativeBudget,
          message,
          sourceEntityType:
            sourceEntityType || (isPartnership ? "partnership" : "contact"),
          sourceEntityId,
          websiteHoneypot: honeypot,
        }),
      });

      const data = await res.json();

      if (res.status === 429) {
        setStatus("error");
        setServerError(
          "You have made several requests in a short time. Please wait a moment before trying again."
        );
        return;
      }

      if (!res.ok) {
        setStatus("error");
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setServerError(
          data.error ||
            "Your enquiry could not be sent. Please try again. Your entered details are still available below."
        );
        return;
      }

      setAcceptedId(data.id || null);
      setStatus("accepted");
      setDedupKey(generateDedupKey());
    } catch {
      setStatus("error");
      setServerError(
        "Your enquiry could not be sent. Please try again. Your entered details are still available below."
      );
    }
  }

  // Screen 28 — Accepted State
  if (status === "accepted") {
    return (
      <div
        role="status"
        className="daw-chassis p-8 sm:p-12 space-y-6 border-[#38e8ff]/40"
      >
        <div className="flex items-center gap-3 text-[#38e8ff]">
          <CheckCircle2 className="h-6 w-6" />
          <span className="mono-kicker">
            {isPartnership ? "PARTNERSHIP ENQUIRY RECEIVED" : "ENQUIRY RECEIVED"}
          </span>
        </div>

        <h2 className="display-sub text-[#f3f5f8]">
          {isPartnership
            ? "Thank you. Your partnership enquiry has been received."
            : "Thank you. Your enquiry has been received."}
        </h2>

        <p className="text-[#9aa7ba] text-base leading-relaxed max-w-xl">
          We have saved your message for the team to review.
          {acceptedId && (
            <span className="block font-mono text-xs text-[#6c7a8e] mt-3">
              Reference ID: {acceptedId}
            </span>
          )}
        </p>

        <div className="flex flex-wrap gap-4 pt-2">
          <Link href="/" className="daw-cta-primary">
            <span>Back to Home</span>
            <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
          </Link>
          <Link href="/services" className="daw-cta-secondary">
            <span>Explore Our Services</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      {/* Honeypot */}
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

      {status === "error" && serverError && (
        <div
          role="alert"
          className="border border-[#ff3b9a]/60 bg-[#ff3b9a]/10 p-6 space-y-3"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-[#ff3b9a] shrink-0 mt-0.5" />
            <div>
              <p className="font-display font-bold text-lg text-[#f3f5f8]">
                Your enquiry could not be sent.
              </p>
              <p className="text-sm text-[#f3f5f8]/80 mt-1">{serverError}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 pt-1">
            <button type="submit" className="daw-cta-secondary text-xs py-2">
              Try Again
            </button>
            <a
              href="mailto:idealconceptsolutions@gmail.com"
              className="daw-cta-secondary text-xs py-2"
            >
              Email Us
            </a>
          </div>
        </div>
      )}

      {/* Row 1: Name + Organisation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
        <div>
          <label
            htmlFor="enq-name"
            className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2"
          >
            {isPartnership ? "Your name *" : "Your full name *"}
          </label>
          <input
            id="enq-name"
            type="text"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            className="w-full bg-transparent border-b border-white/20 py-3 text-[#f3f5f8] placeholder:text-[#6c7a8e] focus:border-[#38e8ff] focus:outline-none"
          />
          {fieldErrors.name && (
            <p className="text-xs text-[#ff3b9a] mt-2">{fieldErrors.name}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="enq-org"
            className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2"
          >
            {isPartnership ? "Organisation *" : "Organisation — optional"}
          </label>
          <input
            id="enq-org"
            type="text"
            required={isPartnership}
            maxLength={160}
            value={organisation}
            onChange={(e) => setOrganisation(e.target.value)}
            placeholder="Church, company or organisation"
            className="w-full bg-transparent border-b border-white/20 py-3 text-[#f3f5f8] placeholder:text-[#6c7a8e] focus:border-[#38e8ff] focus:outline-none"
          />
          {fieldErrors.organisation && (
            <p className="text-xs text-[#ff3b9a] mt-2">
              {fieldErrors.organisation}
            </p>
          )}
        </div>
      </div>

      {/* Row 2: Email + Phone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
        <div>
          <label
            htmlFor="enq-email"
            className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2"
          >
            {isPartnership ? "Work email address *" : "Email address *"}
          </label>
          <input
            id="enq-email"
            type="email"
            required
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            className="w-full bg-transparent border-b border-white/20 py-3 text-[#f3f5f8] placeholder:text-[#6c7a8e] focus:border-[#38e8ff] focus:outline-none"
          />
          {fieldErrors.email && (
            <p className="text-xs text-[#ff3b9a] mt-2">{fieldErrors.email}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="enq-phone"
            className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2"
          >
            {isPartnership
              ? "Phone number — optional"
              : "Phone or WhatsApp number — optional"}
          </label>
          <input
            id="enq-phone"
            type="tel"
            maxLength={40}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Include your country code"
            className="w-full bg-transparent border-b border-white/20 py-3 text-[#f3f5f8] placeholder:text-[#6c7a8e] focus:border-[#38e8ff] focus:outline-none"
          />
        </div>
      </div>

      {/* Category Pills (Kyma interactive pill selector!) */}
      {isPartnership ? (
        <div>
          <p className="mono-kicker text-[11px] text-[#9aa7ba] mb-3">
            Collaboration type *
          </p>
          <div className="flex flex-wrap gap-2.5">
            {COLLABORATION_TYPES.map((opt) => {
              const selected = collaborationType === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setCollaborationType(opt)}
                  aria-pressed={selected}
                  className={`border px-4 py-2.5 font-mono text-xs transition-colors ${
                    selected
                      ? "border-[#38e8ff] bg-[#38e8ff]/12 text-[#38e8ff]"
                      : "border-white/15 bg-[#0c1017] text-[#9aa7ba] hover:border-white/35 hover:text-[#f3f5f8]"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div>
          <p className="mono-kicker text-[11px] text-[#9aa7ba] mb-3">
            How can we help? *
          </p>
          <div className="flex flex-wrap gap-2.5">
            {ENQUIRY_CATEGORIES.map((cat) => {
              const selected = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    setFieldErrors((prev) => ({ ...prev, category: "" }));
                  }}
                  aria-pressed={selected}
                  className={`border px-4 py-2.5 font-mono text-xs transition-colors ${
                    selected
                      ? "border-[#38e8ff] bg-[#38e8ff]/12 text-[#38e8ff]"
                      : "border-white/15 bg-[#0c1017] text-[#9aa7ba] hover:border-white/35 hover:text-[#f3f5f8]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          {fieldErrors.category && (
            <p className="text-xs text-[#ff3b9a] mt-2">
              {fieldErrors.category}
            </p>
          )}
        </div>
      )}

      {/* Optional Project Context Row (Contact mode) */}
      {!isPartnership && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div>
            <label
              htmlFor="enq-location"
              className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2"
            >
              Location — optional
            </label>
            <input
              id="enq-location"
              type="text"
              maxLength={120}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City and country"
              className="w-full bg-transparent border-b border-white/20 py-3 text-[#f3f5f8] placeholder:text-[#6c7a8e] focus:border-[#38e8ff] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="enq-timing"
              className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2"
            >
              Proposed timing — optional
            </label>
            <input
              id="enq-timing"
              type="text"
              maxLength={120}
              value={proposedTiming}
              onChange={(e) => setProposedTiming(e.target.value)}
              placeholder="Event date or timeframe"
              className="w-full bg-transparent border-b border-white/20 py-3 text-[#f3f5f8] placeholder:text-[#6c7a8e] focus:border-[#38e8ff] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="enq-budget"
              className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2"
            >
              Indicative budget — optional
            </label>
            <input
              id="enq-budget"
              type="text"
              maxLength={120}
              value={indicativeBudget}
              onChange={(e) => setIndicativeBudget(e.target.value)}
              placeholder="Include the currency"
              className="w-full bg-transparent border-b border-white/20 py-3 text-[#f3f5f8] placeholder:text-[#6c7a8e] focus:border-[#38e8ff] focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* Message Textarea */}
      <div>
        <label
          htmlFor="enq-message"
          className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2"
        >
          {isPartnership
            ? "What would you like to achieve? *"
            : "Tell us about the assignment *"}
        </label>
        <textarea
          id="enq-message"
          rows={5}
          required
          maxLength={5000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            isPartnership
              ? "Share your organisation's interests, target audience and collaboration goals_"
              : "Describe your current situation and the support you need_"
          }
          className="w-full bg-[#0b0f16] border border-white/15 p-4 text-[#f3f5f8] placeholder:text-[#6c7a8e] focus:border-[#38e8ff] focus:outline-none"
        />
        <div className="flex items-center justify-between mt-2">
          {fieldErrors.message ? (
            <p className="text-xs text-[#ff3b9a]">{fieldErrors.message}</p>
          ) : (
            <span className="text-xs text-[#6c7a8e]">
              We will use these details to respond to your enquiry. Read our{" "}
              <Link href="/privacy" className="underline hover:text-[#f3f5f8]">
                Privacy Policy
              </Link>{" "}
              for more information.
            </span>
          )}
          <span className="font-mono text-[11px] text-[#6c7a8e] shrink-0 ml-4">
            {message.length}/5000
          </span>
        </div>
      </div>

      {/* Submit Action */}
      <div>
        <button
          type="submit"
          disabled={status === "submitting"}
          data-cursor="SEND"
          className="daw-cta-primary disabled:opacity-60"
        >
          <span>
            {status === "submitting"
              ? "Sending your enquiry…"
              : isPartnership
              ? "Send Partnership Enquiry"
              : "Send Enquiry"}
          </span>
          <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
        </button>
      </div>
    </form>
  );
}
