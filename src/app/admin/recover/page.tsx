"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";

export default function AdminRecoverPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [working, setWorking] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setWorking(true);
    await fetch("/api/auth/recover", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    }).catch(() => {});
    setSent(true);
    setWorking(false);
  }

  return (
    <div className="min-h-screen bg-[#06080b] text-[#f3f5f8] flex items-center justify-center p-6">
      <div className="w-full max-w-md daw-chassis p-8 sm:p-10 space-y-6">
        <p className="mono-kicker text-[#38e8ff]">ACCOUNT RECOVERY</p>
        <h1 className="font-display font-extrabold text-3xl">
          Recover access.
        </h1>

        {sent ? (
          <div className="space-y-5">
            <div className="flex items-start gap-3 border border-[#38e8ff]/40 bg-[#38e8ff]/5 p-4 text-sm text-[#f3f5f8]">
              <CheckCircle2 className="h-5 w-5 text-[#38e8ff] shrink-0 mt-0.5" />
              <p>
                If an eligible account exists, recovery instructions will be
                sent.
              </p>
            </div>
            <Link href="/admin/sign-in" className="daw-cta-secondary w-full justify-between">
              <span>Return to Sign-in</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <p className="text-sm text-[#9aa7ba]">
              Enter your account email to begin the configured recovery process.
            </p>
            <div>
              <label
                htmlFor="rec-email"
                className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2"
              >
                Email address
              </label>
              <input
                id="rec-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@idealconceptsolutions.com"
                className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-3 text-sm text-[#f3f5f8] focus:border-[#38e8ff] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={working}
              className="daw-cta-primary w-full justify-between"
            >
              <span>
                {working ? "Requesting…" : "Request Recovery Instructions"}
              </span>
              <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
            </button>
          </form>
        )}

        <Link
          href="/admin/sign-in"
          className="block text-center font-mono text-xs text-[#6c7a8e] hover:text-[#38e8ff]"
        >
          Back to Sign-in
        </Link>
      </div>
    </div>
  );
}
