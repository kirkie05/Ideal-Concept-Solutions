"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, AlertCircle, Mail } from "lucide-react";
import { ENQUIRY_STATUSES } from "@/lib/validation";

interface NoteItem {
  id: string;
  body: string;
  createdAt: string;
  author: { displayName: string; role: string };
}

interface StaffOption {
  id: string;
  displayName: string;
  role: string;
}

interface EnquiryData {
  id: string;
  name: string;
  organisation: string;
  email: string;
  phone: string;
  category: string;
  collaborationType: string;
  location: string;
  proposedTiming: string;
  indicativeBudget: string;
  message: string;
  sourceEntityType: string;
  sourceEntityId: string;
  status: string;
  assignedToId: string | null;
  createdAt: string;
  notes: NoteItem[];
}

export function EnquiryDetailClient({
  initialEnquiry,
  staffOptions,
}: {
  initialEnquiry: EnquiryData;
  staffOptions: StaffOption[];
}) {
  const [enquiry, setEnquiry] = useState(initialEnquiry);
  const [status, setStatus] = useState(initialEnquiry.status);
  const [assignedToId, setAssignedToId] = useState(
    initialEnquiry.assignedToId || ""
  );
  const [noteBody, setNoteBody] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    msg: string;
  } | null>(null);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const res = await fetch(`/api/admin/enquiries/${enquiry.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        assignedToId: assignedToId || null,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setFeedback({ type: "err", msg: data.error || "Could not update enquiry." });
      return;
    }
    setEnquiry((prev) => ({ ...prev, status, assignedToId: assignedToId || null }));
    setFeedback({ type: "ok", msg: "Enquiry updated." });
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!noteBody.trim()) return;
    setSaving(true);
    setFeedback(null);
    const res = await fetch(`/api/admin/enquiries/${enquiry.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ noteBody }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setFeedback({ type: "err", msg: data.error || "Could not save note." });
      return;
    }
    setEnquiry((prev) => ({ ...prev, notes: [data.note, ...prev.notes] }));
    setNoteBody("");
    setFeedback({ type: "ok", msg: "Internal note added." });
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-white/[0.08] pb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/admin/enquiries"
            className="inline-flex items-center gap-1.5 mono-kicker text-[11px] text-[#9aa7ba] hover:text-[#38e8ff]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Enquiries</span>
          </Link>
          <h1 className="font-display font-extrabold text-3xl text-[#f3f5f8]">
            Enquiry from {enquiry.name}
          </h1>
          <p className="font-mono text-xs text-[#6c7a8e]">
            Received {new Date(enquiry.createdAt).toLocaleString("en-GB")} ·{" "}
            {enquiry.category} ·{" "}
            <span className="text-[#38e8ff]">{enquiry.status}</span>
          </p>
        </div>

        <a
          href={`mailto:${enquiry.email}?subject=${encodeURIComponent(
            `Re: Your Ideal Concept Solutions ${enquiry.category} enquiry`
          )}`}
          className="daw-cta-secondary text-xs py-2.5"
        >
          <Mail className="h-3.5 w-3.5 text-[#38e8ff]" />
          <span>Email Contact</span>
        </a>
      </div>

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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Message & Internal Notes */}
        <div className="lg:col-span-7 space-y-6">
          <div className="daw-chassis p-6 space-y-4">
            <p className="mono-kicker text-[#38e8ff]">MESSAGE</p>
            <p className="text-base text-[#f3f5f8] whitespace-pre-wrap leading-relaxed">
              {enquiry.message}
            </p>
            {(enquiry.sourceEntityType || enquiry.sourceEntityId) && (
              <p className="font-mono text-[11px] text-[#6c7a8e] border-t border-white/[0.08] pt-3">
                Source: {enquiry.sourceEntityType}
                {enquiry.sourceEntityId ? ` / ${enquiry.sourceEntityId}` : ""}
              </p>
            )}
          </div>

          <div className="daw-chassis p-6 space-y-5">
            <div>
              <p className="mono-kicker text-[#8b5cf6]">INTERNAL NOTES</p>
              <p className="text-xs text-[#6c7a8e] mt-1">
                Internal notes are visible only to authorised staff.
              </p>
            </div>

            <form onSubmit={handleAddNote} className="space-y-3">
              <textarea
                rows={3}
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="Add an internal update for the team."
                className="w-full bg-[#0a0d13] border border-white/15 p-3 text-sm text-[#f3f5f8] focus:border-[#38e8ff] focus:outline-none"
              />
              <button
                type="submit"
                disabled={saving}
                className="daw-cta-secondary text-xs py-2"
              >
                Add Internal Note
              </button>
            </form>

            {enquiry.notes.length > 0 && (
              <ul className="divide-y divide-white/[0.07] border-t border-white/[0.08] pt-2">
                {enquiry.notes.map((n) => (
                  <li key={n.id} className="py-4 space-y-1">
                    <p className="text-sm text-[#f3f5f8] whitespace-pre-wrap">
                      {n.body}
                    </p>
                    <p className="font-mono text-[11px] text-[#6c7a8e]">
                      {n.author.displayName} ·{" "}
                      {new Date(n.createdAt).toLocaleString("en-GB")}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Right: Contact & Workflow Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="daw-chassis p-6 space-y-4">
            <p className="mono-kicker text-[#38e8ff]">CONTACT DETAILS</p>
            <dl className="divide-y divide-white/[0.06] text-sm">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#6c7a8e]">Name</dt>
                <dd className="text-[#f3f5f8] text-right">{enquiry.name}</dd>
              </div>
              {enquiry.organisation && (
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#6c7a8e]">Organisation</dt>
                  <dd className="text-[#f3f5f8] text-right">
                    {enquiry.organisation}
                  </dd>
                </div>
              )}
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#6c7a8e]">Email</dt>
                <dd className="text-[#38e8ff] text-right break-all">
                  {enquiry.email}
                </dd>
              </div>
              {enquiry.phone && (
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#6c7a8e]">Phone</dt>
                  <dd className="text-[#f3f5f8] text-right">{enquiry.phone}</dd>
                </div>
              )}
              {enquiry.location && (
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#6c7a8e]">Location</dt>
                  <dd className="text-[#f3f5f8] text-right">
                    {enquiry.location}
                  </dd>
                </div>
              )}
              {enquiry.proposedTiming && (
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#6c7a8e]">Proposed Timing</dt>
                  <dd className="text-[#f3f5f8] text-right">
                    {enquiry.proposedTiming}
                  </dd>
                </div>
              )}
              {enquiry.indicativeBudget && (
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#6c7a8e]">Indicative Budget</dt>
                  <dd className="text-[#f3f5f8] text-right">
                    {enquiry.indicativeBudget}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <form onSubmit={handleUpdate} className="daw-chassis p-6 space-y-5">
            <p className="mono-kicker text-[#38e8ff]">ASSIGNMENT &amp; STATUS</p>
            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Assigned To
              </label>
              <select
                value={assignedToId}
                onChange={(e) => setAssignedToId(e.target.value)}
                className="w-full bg-[#0a0d13] border border-white/15 px-3 py-2.5 text-sm text-[#f3f5f8]"
              >
                <option value="">Unassigned</option>
                {staffOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.displayName} ({s.role})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Workflow Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-[#0a0d13] border border-white/15 px-3 py-2.5 text-sm text-[#f3f5f8]"
              >
                {ENQUIRY_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace("_", " ")}
                  </option>
                ))}
              </select>
            </div>

            <p className="text-xs text-[#6c7a8e]">
              Closing an enquiry records its workflow outcome. It does not
              confirm payment or a signed agreement.
            </p>

            <button
              type="submit"
              disabled={saving}
              className="daw-cta-primary w-full justify-center text-xs py-2.5"
            >
              Update Status &amp; Assignment
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
