"use client";

import React, { useState } from "react";
import { Download, Eye } from "lucide-react";
import type { StaffRole } from "@/lib/auth";

interface SubscriberRow {
  id: string;
  name: string;
  email: string;
  status: string;
  source: string;
  consentWording: string;
  consentVersion: string;
  requestedAt: string;
  confirmedAt: string | null;
  unsubscribedAt: string | null;
}

export function SubscribersClient({
  initialItems,
  role,
}: {
  initialItems: SubscriberRow[];
  role: StaffRole;
}) {
  const [items, setItems] = useState(initialItems);
  const [inspecting, setInspecting] = useState<SubscriberRow | null>(null);

  async function handleUnsubscribe(id: string) {
    const res = await fetch("/api/admin/subscribers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "unsubscribe" }),
    });
    if (res.ok) {
      setItems((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                status: "UNSUBSCRIBED",
                unsubscribedAt: new Date().toISOString(),
              }
            : s
        )
      );
    }
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-white/[0.08] pb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mono-kicker text-[#8b5cf6]">AUDIENCE CONSENT</p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl mt-1">
            Subscribers
          </h1>
          <p className="text-sm text-[#9aa7ba] mt-1">
            Manage confirmed learning-list subscriptions and suppression status.
          </p>
        </div>

        {role === "OWNER_ADMIN" && (
          <a
            href="/api/admin/subscribers?format=csv"
            className="daw-cta-secondary text-xs py-2.5"
          >
            <Download className="h-3.5 w-3.5 text-[#38e8ff]" />
            <span>Export CSV</span>
          </a>
        )}
      </div>

      <p className="border border-white/10 bg-[#0c1017] px-4 py-3 text-xs font-mono text-[#9aa7ba]">
        Unsubscribed or suppressed addresses must not be reactivated without a
        new explicit, confirmed signup.
      </p>

      {items.length === 0 ? (
        <div className="daw-chassis p-10 text-center text-sm text-[#9aa7ba]">
          No subscriptions match this view.
        </div>
      ) : (
        <div className="daw-chassis overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] font-mono text-[11px] uppercase text-[#6c7a8e]">
                <th className="py-3.5 px-5">Name / Email</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Source</th>
                <th className="py-3.5 px-4">Confirmed On</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {items.map((s) => (
                <tr key={s.id}>
                  <td className="py-4 px-5">
                    <p className="font-medium text-[#f3f5f8]">
                      {s.name || "—"}
                    </p>
                    <p className="font-mono text-xs text-[#9aa7ba]">{s.email}</p>
                  </td>
                  <td className="py-4 px-4">
                    <span className="border border-white/15 px-2 py-0.5 font-mono text-[10px] text-[#38e8ff]">
                      {s.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="py-4 px-4 font-mono text-xs text-[#9aa7ba]">
                    {s.source}
                  </td>
                  <td className="py-4 px-4 font-mono text-xs text-[#6c7a8e]">
                    {s.confirmedAt
                      ? new Date(s.confirmedAt).toLocaleDateString("en-GB")
                      : "Pending"}
                  </td>
                  <td className="py-4 px-5 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => setInspecting(s)}
                        className="inline-flex items-center gap-1 border border-white/15 px-2.5 py-1.5 font-mono text-[11px] text-[#f3f5f8] hover:border-[#38e8ff]"
                      >
                        <Eye className="h-3 w-3" />
                        <span>Consent Record</span>
                      </button>
                      {s.status !== "UNSUBSCRIBED" &&
                        s.status !== "SUPPRESSED" && (
                          <button
                            type="button"
                            onClick={() => handleUnsubscribe(s.id)}
                            className="border border-[#ff3b9a]/50 px-2.5 py-1.5 font-mono text-[11px] text-[#ff3b9a]"
                          >
                            Unsubscribe
                          </button>
                        )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {inspecting && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div className="daw-chassis max-w-lg w-full p-6 space-y-5">
            <h2 className="font-display font-bold text-xl">Consent Record</h2>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="mono-kicker text-[10px] text-[#6c7a8e]">
                  Signup Source
                </dt>
                <dd className="text-[#f3f5f8]">{inspecting.source}</dd>
              </div>
              <div>
                <dt className="mono-kicker text-[10px] text-[#6c7a8e]">
                  Consent Wording
                </dt>
                <dd className="text-[#9aa7ba]">{inspecting.consentWording}</dd>
              </div>
              <div>
                <dt className="mono-kicker text-[10px] text-[#6c7a8e]">
                  Consent Version
                </dt>
                <dd className="font-mono text-xs text-[#38e8ff]">
                  {inspecting.consentVersion}
                </dd>
              </div>
              <div>
                <dt className="mono-kicker text-[10px] text-[#6c7a8e]">
                  Requested / Confirmed / Unsubscribed
                </dt>
                <dd className="font-mono text-xs text-[#9aa7ba]">
                  {new Date(inspecting.requestedAt).toLocaleString("en-GB")} /{" "}
                  {inspecting.confirmedAt
                    ? new Date(inspecting.confirmedAt).toLocaleString("en-GB")
                    : "—"}
                  {" / "}
                  {inspecting.unsubscribedAt
                    ? new Date(inspecting.unsubscribedAt).toLocaleString("en-GB")
                    : "—"}
                </dd>
              </div>
            </dl>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setInspecting(null)}
                className="daw-cta-secondary text-xs py-2"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
