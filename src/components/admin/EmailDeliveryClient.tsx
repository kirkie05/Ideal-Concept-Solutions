"use client";

import React, { useState } from "react";
import Link from "next/link";
import { RotateCcw, CheckCircle2, AlertCircle } from "lucide-react";

interface JobRow {
  id: string;
  template: string;
  recipientEmail: string;
  relatedEnquiryId: string | null;
  status: string;
  attempts: number;
  lastError: string;
  lastAttemptAt: string | null;
}

export function EmailDeliveryClient({ initialJobs }: { initialJobs: JobRow[] }) {
  const [jobs, setJobs] = useState(initialJobs);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  async function handleRetry(jobId: string) {
    setFeedback(null);
    const res = await fetch("/api/admin/email-delivery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", msg: data.error || "Retry failed." });
      return;
    }
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              status: data.job.status,
              attempts: data.job.attempts,
              lastError: data.job.lastError,
              lastAttemptAt: data.job.lastAttemptAt,
            }
          : j
      )
    );
    setFeedback({
      type: "ok",
      msg: data.message || "The job has been queued for another attempt.",
    });
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-white/[0.08] pb-6">
        <p className="mono-kicker text-[#f59e0b]">NOTIFICATION OUTBOX</p>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl mt-1">
          Email Delivery
        </h1>
        <p className="text-sm text-[#9aa7ba] mt-1">
          Review notification jobs and unresolved delivery failures.
        </p>
      </div>

      <p className="border border-white/10 bg-[#0c1017] px-4 py-3 text-xs font-mono text-[#9aa7ba]">
        An accepted enquiry remains saved even if its email notification fails.
      </p>

      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2.5 border p-4 text-sm ${
            feedback.type === "ok"
              ? "border-[#38e8ff]/50 bg-[#38e8ff]/10"
              : "border-[#ff3b9a]/50 bg-[#ff3b9a]/10"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 text-[#38e8ff]" />
          ) : (
            <AlertCircle className="h-4 w-4 text-[#ff3b9a]" />
          )}
          <span>{feedback.msg}</span>
        </div>
      )}

      {jobs.length === 0 ? (
        <div className="daw-chassis p-10 text-center text-sm text-[#9aa7ba]">
          There are no delivery jobs to display.
        </div>
      ) : (
        <div className="daw-chassis overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] font-mono text-[11px] uppercase text-[#6c7a8e]">
                <th className="py-3.5 px-5">Message Type</th>
                <th className="py-3.5 px-4">Recipient</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Attempts</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {jobs.map((j) => (
                <tr key={j.id}>
                  <td className="py-4 px-5">
                    <p className="font-mono text-xs text-[#f3f5f8]">
                      {j.template}
                    </p>
                    {j.lastError && (
                      <p className="text-xs text-[#ff3b9a] mt-0.5">
                        {j.lastError}
                      </p>
                    )}
                  </td>
                  <td className="py-4 px-4 text-[#9aa7ba]">{j.recipientEmail}</td>
                  <td className="py-4 px-4">
                    <span
                      className={`border px-2 py-0.5 font-mono text-[10px] ${
                        j.status === "SENT"
                          ? "border-[#38e8ff]/50 text-[#38e8ff]"
                          : "border-[#ff3b9a]/50 text-[#ff3b9a]"
                      }`}
                    >
                      {j.status}
                    </span>
                  </td>
                  <td className="py-4 px-4 font-mono text-xs text-[#9aa7ba]">
                    {j.attempts}
                  </td>
                  <td className="py-4 px-5 text-right">
                    <div className="inline-flex gap-2">
                      {j.relatedEnquiryId && (
                        <Link
                          href={`/admin/enquiries/${j.relatedEnquiryId}`}
                          className="border border-white/15 px-2.5 py-1.5 font-mono text-[11px] text-[#f3f5f8]"
                        >
                          Open Enquiry
                        </Link>
                      )}
                      {j.status !== "SENT" && (
                        <button
                          type="button"
                          onClick={() => handleRetry(j.id)}
                          className="inline-flex items-center gap-1 border border-[#f59e0b]/50 px-2.5 py-1.5 font-mono text-[11px] text-[#f59e0b]"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>Retry Failed Job</span>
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
    </div>
  );
}
