"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowUpRight, ShieldCheck } from "lucide-react";

export default function AdminVerifyPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setWorking(true);
    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data.error || "The code could not be verified. Please try again."
        );
        setWorking(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("The code could not be verified. Please try again.");
      setWorking(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#06080b] text-[#f3f5f8] flex items-center justify-center p-6">
      <div className="w-full max-w-md daw-chassis p-8 sm:p-10 space-y-6">
        <div className="flex items-center gap-2 mono-kicker text-[#38e8ff]">
          <ShieldCheck className="h-4 w-4" />
          <span>SECOND-FACTOR VERIFICATION</span>
        </div>
        <h1 className="font-display font-extrabold text-3xl">
          Verify your sign-in.
        </h1>
        <p className="text-sm text-[#9aa7ba]">
          Complete the verification step requested by your authentication
          provider.
        </p>

        <form onSubmit={handleVerify} className="space-y-5">
          <div>
            <label
              htmlFor="verify-code"
              className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2"
            >
              Verification code
            </label>
            <input
              id="verify-code"
              type="text"
              inputMode="numeric"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="6-digit code"
              className="w-full bg-[#0a0d13] border border-white/15 px-4 py-3 font-mono text-lg tracking-[0.25em] text-[#f3f5f8] focus:border-[#38e8ff] focus:outline-none"
            />
          </div>

          {error && (
            <div role="alert" className="flex items-center gap-2 text-xs text-[#ff3b9a]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={working}
            className="daw-cta-primary w-full justify-between"
          >
            <span>{working ? "Verifying…" : "Verify"}</span>
            <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
          </button>
        </form>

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
