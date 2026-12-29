"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowUpRight, Lock } from "lucide-react";

export default function AdminSignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data.error ||
            "We could not sign you in. Check your details and try again."
        );
        setSubmitting(false);
        return;
      }

      if (data.requiresVerification) {
        router.push("/admin/verify");
      } else {
        router.push("/admin");
      }
      router.refresh();
    } catch {
      setError("We could not sign you in. Check your details and try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#06080b] text-[#f3f5f8] flex flex-col justify-between p-6 sm:p-12">
      <div className="flex items-center justify-between max-w-5xl w-full mx-auto">
        <Link
          href="/"
          className="mono-kicker text-xs text-[#9aa7ba] hover:text-[#38e8ff]"
        >
          ← Return to Public Website
        </Link>
        <span className="mono-kicker text-xs text-[#38e8ff]">
          ICS / ADMINISTRATION
        </span>
      </div>

      <div className="w-full max-w-md mx-auto daw-chassis p-8 sm:p-10 space-y-8 my-12">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 mono-kicker text-[11px] text-[#38e8ff]">
            <Lock className="h-3.5 w-3.5" />
            <span>STAFF WORKSPACE</span>
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-[-0.03em]">
            Staff sign-in
          </h1>
          <p className="text-sm text-[#9aa7ba]">
            Access the Ideal Concept Solutions management workspace.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="staff-email"
              className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2"
            >
              Email address
            </label>
            <input
              id="staff-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@idealconceptsolutions.com"
              className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-3 text-sm text-[#f3f5f8] focus:border-[#38e8ff] focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="staff-password"
                className="mono-kicker text-[11px] text-[#9aa7ba]"
              >
                Password
              </label>
              <Link
                href="/admin/recover"
                className="font-mono text-[11px] text-[#38e8ff] hover:underline"
              >
                Forgot Password?
              </Link>
            </div>
            <input
              id="staff-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-3 text-sm text-[#f3f5f8] focus:border-[#38e8ff] focus:outline-none"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 border border-[#ff3b9a]/50 bg-[#ff3b9a]/10 p-3.5 text-xs text-[#f3f5f8]"
            >
              <AlertCircle className="h-4 w-4 text-[#ff3b9a] shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="daw-cta-primary w-full justify-between disabled:opacity-60"
          >
            <span>{submitting ? "Signing in…" : "Sign In"}</span>
            <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
          </button>
        </form>

        <p className="border-t border-white/[0.08] pt-5 font-mono text-[11px] text-[#6c7a8e] text-center">
          Authorised staff access only.
        </p>
      </div>

      <div className="text-center font-mono text-[11px] text-[#6c7a8e]">
        Ideal Concept Solutions · Lagos, Nigeria
      </div>
    </div>
  );
}
