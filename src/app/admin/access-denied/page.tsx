import React from "react";
import Link from "next/link";
import { ArrowUpRight, ShieldAlert } from "lucide-react";

export default function AdminAccessDeniedPage() {
  return (
    <div className="min-h-screen bg-[#06080b] text-[#f3f5f8] flex items-center justify-center p-6">
      <div className="w-full max-w-lg daw-chassis p-8 sm:p-10 space-y-6">
        <div className="flex items-center gap-2 mono-kicker text-[#ff3b9a]">
          <ShieldAlert className="h-4 w-4" />
          <span>403 / ACCESS RESTRICTED</span>
        </div>
        <h1 className="font-display font-extrabold text-3xl">
          You do not have access to this area.
        </h1>
        <p className="text-sm text-[#9aa7ba] leading-relaxed">
          Contact the account owner if you need a change to your permissions.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/admin" className="daw-cta-primary">
            <span>Back to Overview</span>
            <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
          </Link>
          <Link href="/admin/sign-in" className="daw-cta-secondary">
            <span>Sign In Again</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
