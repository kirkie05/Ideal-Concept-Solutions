"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2, History, RotateCcw } from "lucide-react";
import type { StaffRole } from "@/lib/auth";

interface RevisionRow {
  id: string;
  version: number;
  changeSummary: string;
  authorName: string;
  createdAt: string;
}

interface CohortRow {
  id: string;
  name: string;
  startAt: string | null;
  timezone: string;
  deliveryFormat: string;
  status: string;
}

interface ContentEditorClientProps {
  type:
    | "content"
    | "services"
    | "projects"
    | "products"
    | "training"
    | "events"
    | "insights";
  isNew: boolean;
  role: StaffRole;
  initialItem: Record<string, unknown>;
  initialRevisions: RevisionRow[];
}

export function ContentEditorClient({
  type,
  isNew,
  role,
  initialItem,
  initialRevisions,
}: ContentEditorClientProps) {
  const router = useRouter();
  const isOwner = role === "OWNER_ADMIN";

  const [tab, setTab] = useState<"content" | "seo" | "publication" | "history">(
    "content"
  );
  const [form, setForm] = useState<Record<string, unknown>>(initialItem);
  const [revisions, setRevisions] = useState<RevisionRow[]>(initialRevisions);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    msg: string;
  } | null>(null);
  const [conflictData, setConflictData] = useState<Record<string, unknown> | null>(
    null
  );
  const [leavePrompt, setLeavePrompt] = useState(false);
  const [cancelEventPrompt, setCancelEventPrompt] = useState(false);
  const [restoreTarget, setRestoreTarget] = useState<RevisionRow | null>(null);

  // Cohort quick-add state (Screen 38)
  const [newCohortName, setNewCohortName] = useState("");
  const [newCohortFormat, setNewCohortFormat] = useState("In person · Lagos");
  const [newCohortStart, setNewCohortStart] = useState("");
  const [newCohortUrl, setNewCohortUrl] = useState("");

  const setField = (key: string, value: unknown) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  };

  async function save(targetStatus?: string) {
    setSaving(true);
    setFeedback(null);
    const payload: Record<string, unknown> = {
      ...form,
      ...(targetStatus ? { status: targetStatus } : {}),
      expectedVersion: form.version,
    };

    try {
      const url = isNew
        ? `/api/admin/content/${type}`
        : `/api/admin/content/${type}/${String(form.id)}`;
      const res = await fetch(url, {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.status === 409 && data.conflict) {
        setConflictData(data.latest);
        setSaving(false);
        return;
      }

      if (!res.ok) {
        setFeedback({
          type: "err",
          msg: data.error || "Complete the highlighted fields before publishing.",
        });
        setSaving(false);
        return;
      }

      setDirty(false);
      if (isNew && data.item?.id) {
        router.push(`/admin/editor/${type}/${data.item.id}`);
        router.refresh();
        return;
      }

      setForm(data.item);
      setFeedback({
        type: "ok",
        msg:
          targetStatus === "PUBLISHED"
            ? "Content published."
            : targetStatus === "IN_REVIEW"
            ? "Submitted for review."
            : "Draft saved.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "err",
        msg: "Your changes could not be saved. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleRestore(rev: RevisionRow) {
    setSaving(true);
    setFeedback(null);
    const res = await fetch(`/api/admin/content/${type}/${String(form.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "restore",
        revisionId: rev.id,
        expectedVersion: form.version,
      }),
    });
    const data = await res.json();
    setRestoreTarget(null);
    setSaving(false);
    if (!res.ok) {
      setFeedback({ type: "err", msg: data.error || "Could not restore revision." });
      return;
    }
    setForm(data.item);
    setDirty(false);
    setFeedback({
      type: "ok",
      msg:
        data.message ||
        "A new revision has been created. Review it before publishing.",
    });
    setRevisions((prev) => [
      {
        id: `restored-${Date.now()}`,
        version: data.item.version,
        changeSummary: `Restored from version ${rev.version}`,
        authorName: "Current staff",
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    router.refresh();
  }

  async function handleAddCohort(e: React.FormEvent) {
    e.preventDefault();
    if (!newCohortName.trim() || !form.id) return;
    setFeedback(null);
    const res = await fetch("/api/admin/cohorts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        programmeId: form.id,
        name: newCohortName,
        deliveryFormat: newCohortFormat,
        startAt: newCohortStart || null,
        externalRegistrationUrl: newCohortUrl,
        status: "PLANNED",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", msg: data.error || "Could not add cohort." });
      return;
    }
    const existingCohorts = (form.cohorts as CohortRow[]) || [];
    setForm((prev) => ({
      ...prev,
      cohorts: [...existingCohorts, data.cohort],
    }));
    setNewCohortName("");
    setNewCohortStart("");
    setNewCohortUrl("");
    setFeedback({ type: "ok", msg: "Cohort saved." });
  }

  const backHref = `/admin/${type}`;
  const cohorts = (form.cohorts as CohortRow[]) || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-white/[0.08] pb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => (dirty ? setLeavePrompt(true) : router.push(backHref))}
            className="inline-flex items-center gap-1.5 mono-kicker text-[11px] text-[#9aa7ba] hover:text-[#38e8ff]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to {type}</span>
          </button>
          <h1 className="font-display font-extrabold text-3xl text-[#f3f5f8]">
            {isNew ? `New ${type} record` : `Edit: ${String(form.title || type)}`}
          </h1>
          <p className="font-mono text-xs text-[#6c7a8e]">
            Status: <span className="text-[#38e8ff]">{String(form.status || "DRAFT")}</span>
            {!isNew && ` · Version ${String(form.version || 1)}`}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={saving}
            onClick={() => save("DRAFT")}
            className="daw-cta-secondary text-xs py-2.5 px-4"
          >
            {saving ? "Saving…" : "Save Draft"}
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => save("IN_REVIEW")}
            className="border border-[#f59e0b]/50 bg-[#f59e0b]/10 px-4 py-2.5 font-mono text-xs uppercase text-[#f59e0b] hover:bg-[#f59e0b]/20"
          >
            Submit for Review
          </button>

          {isOwner && (
            <button
              type="button"
              disabled={saving}
              onClick={() => save(type === "events" ? "OPEN" : "PUBLISHED")}
              className="daw-cta-primary text-xs py-2.5 px-4"
            >
              {type === "events" ? "Open Registration" : "Publish"}
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2.5 border p-4 text-sm ${
            feedback.type === "ok"
              ? "border-[#38e8ff]/50 bg-[#38e8ff]/10 text-[#f3f5f8]"
              : "border-[#ff3b9a]/50 bg-[#ff3b9a]/10 text-[#f3f5f8]"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 text-[#38e8ff] shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 text-[#ff3b9a] shrink-0" />
          )}
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* Editor Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/[0.08] pb-3">
        {(
          [
            ["content", "Content"],
            ["seo", "Search Preview"],
            ["publication", "Publication"],
            ...(!isNew ? [["history", `History (${revisions.length})`]] : []),
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key as typeof tab)}
            className={`px-4 py-2 font-mono text-xs uppercase border ${
              tab === key
                ? "border-[#38e8ff] bg-[#38e8ff]/10 text-[#38e8ff]"
                : "border-transparent text-[#9aa7ba] hover:text-[#f3f5f8]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1 — CONTENT FIELDS */}
      {tab === "content" && (
        <div className="daw-chassis p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Title *
              </label>
              <input
                type="text"
                value={String(form.title || "")}
                onChange={(e) => setField("title", e.target.value)}
                className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8] focus:border-[#38e8ff] focus:outline-none"
              />
            </div>

            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                URL Slug *
              </label>
              <input
                type="text"
                value={String(form.slug || "")}
                disabled={!isNew}
                onChange={(e) => setField("slug", e.target.value)}
                placeholder="auto-generated-from-title"
                className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 font-mono text-xs text-[#f3f5f8] disabled:opacity-60 focus:border-[#38e8ff] focus:outline-none"
              />
            </div>
          </div>

          {/* Type-Specific Fields */}
          {type === "products" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                    Product Type
                  </label>
                  <select
                    value={String(form.productType || "Book")}
                    onChange={(e) => setField("productType", e.target.value)}
                    className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
                  >
                    <option value="Book">Book</option>
                    <option value="Journal">Journal</option>
                    <option value="Toolkit">Toolkit</option>
                    <option value="Video Training">Video Training</option>
                  </select>
                </div>
                <div>
                  <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                    Availability
                  </label>
                  <select
                    value={String(form.availability || "PREVIEW_ONLY")}
                    onChange={(e) => setField("availability", e.target.value)}
                    className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="COMING_SOON">Coming Soon</option>
                    <option value="PREVIEW_ONLY">Preview Only</option>
                    <option value="AVAILABLE">Available</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>
                <div>
                  <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                    Author
                  </label>
                  <input
                    type="text"
                    value={String(form.author || "David Joshua Owulo")}
                    onChange={(e) => setField("author", e.target.value)}
                    className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-white/[0.08] pt-6">
                <div>
                  <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                    Sales Provider (e.g. Selar)
                  </label>
                  <input
                    type="text"
                    value={String(form.salesProvider || "")}
                    onChange={(e) => setField("salesProvider", e.target.value)}
                    placeholder="Selar"
                    className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
                  />
                </div>
                <div>
                  <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                    Approved HTTPS Checkout URL
                  </label>
                  <input
                    type="url"
                    value={String(form.checkoutUrl || "")}
                    onChange={(e) => setField("checkoutUrl", e.target.value)}
                    placeholder="https://selar.co/..."
                    className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
                  />
                  <p className="text-[11px] text-[#6c7a8e] mt-1">
                    Available products require an approved external checkout link.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                    Display Price (minor units, optional)
                  </label>
                  <input
                    type="number"
                    value={form.priceMinor === null || form.priceMinor === undefined ? "" : String(form.priceMinor)}
                    onChange={(e) => setField("priceMinor", e.target.value)}
                    placeholder="e.g. 1500000 for 15,000"
                    className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
                  />
                </div>
                <div>
                  <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                    Currency (optional)
                  </label>
                  <input
                    type="text"
                    value={String(form.currency || "")}
                    onChange={(e) => setField("currency", e.target.value)}
                    placeholder="NGN or USD"
                    className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2.5 cursor-pointer text-sm text-[#9aa7ba]">
                    <input
                      type="checkbox"
                      checked={Boolean(form.sampleApproved)}
                      onChange={(e) =>
                        setField("sampleApproved", e.target.checked)
                      }
                      className="h-4 w-4 accent-[#38e8ff]"
                    />
                    <span>Approved public sample enabled</span>
                  </label>
                </div>
              </div>
            </>
          )}

          {type === "projects" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                  Category
                </label>
                <select
                  value={String(form.category || "Recording")}
                  onChange={(e) => setField("category", e.target.value)}
                  className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
                >
                  <option value="Recording">Recording</option>
                  <option value="Mixing & Mastering">Mixing &amp; Mastering</option>
                  <option value="Live Sound">Live Sound</option>
                  <option value="Broadcast">Broadcast</option>
                  <option value="Installations">Installations</option>
                </select>
              </div>
              <div>
                <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                  Exact ICS Role *
                </label>
                <input
                  type="text"
                  value={String(form.exactRole || "")}
                  onChange={(e) => setField("exactRole", e.target.value)}
                  placeholder="e.g. Live Mixing"
                  className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
                />
              </div>
              <div>
                <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                  Image Rights Status
                </label>
                <select
                  value={String(form.imageRightsStatus || "ILLUSTRATIVE")}
                  onChange={(e) => setField("imageRightsStatus", e.target.value)}
                  className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
                >
                  <option value="APPROVED">Approved</option>
                  <option value="ILLUSTRATIVE">Illustrative</option>
                  <option value="PENDING">Pending</option>
                </select>
              </div>
            </div>
          )}

          {type === "insights" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                  Category
                </label>
                <select
                  value={String(form.category || "Mixing")}
                  onChange={(e) => setField("category", e.target.value)}
                  className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
                >
                  <option value="Mixing">Mixing</option>
                  <option value="System Optimisation">System Optimisation</option>
                  <option value="Live Production">Live Production</option>
                  <option value="Worship Teams">Worship Teams</option>
                  <option value="Broadcast">Broadcast</option>
                  <option value="Professional Development">
                    Professional Development
                  </option>
                </select>
              </div>
              <div>
                <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                  Author *
                </label>
                <input
                  type="text"
                  value={String(form.author || "David Joshua Owulo")}
                  onChange={(e) => setField("author", e.target.value)}
                  className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
                />
              </div>
            </div>
          )}

          {type === "events" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                  Start Date &amp; Time
                </label>
                <input
                  type="datetime-local"
                  value={
                    form.startAt
                      ? new Date(String(form.startAt)).toISOString().slice(0, 16)
                      : ""
                  }
                  onChange={(e) => setField("startAt", e.target.value)}
                  className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
                />
              </div>
              <div>
                <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                  Format (In person / Online / Hybrid)
                </label>
                <input
                  type="text"
                  value={String(form.format || "")}
                  onChange={(e) => setField("format", e.target.value)}
                  className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
                />
              </div>
              <div>
                <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                  Venue / Access Information
                </label>
                <input
                  type="text"
                  value={String(form.venueOrAccess || "")}
                  onChange={(e) => setField("venueOrAccess", e.target.value)}
                  className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
                />
              </div>
              <div>
                <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                  Registration URL
                </label>
                <input
                  type="url"
                  value={String(form.registrationUrl || "")}
                  onChange={(e) => setField("registrationUrl", e.target.value)}
                  className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
                />
              </div>
            </div>
          )}

          {/* Summary / Excerpt */}
          <div>
            <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
              {type === "insights" ? "Excerpt" : "Short Summary"}
            </label>
            <textarea
              rows={2}
              value={String(
                type === "insights"
                  ? form.excerpt || ""
                  : type === "services"
                  ? form.shortSummary || ""
                  : form.summary || ""
              )}
              onChange={(e) =>
                setField(
                  type === "insights"
                    ? "excerpt"
                    : type === "services"
                    ? "shortSummary"
                    : "summary",
                  e.target.value
                )
              }
              className="w-full bg-[#0a0d13] border border-white/15 p-3.5 text-sm text-[#f3f5f8] focus:border-[#38e8ff] focus:outline-none"
            />
          </div>

          {/* Main Body / Description */}
          <div>
            <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
              {type === "products"
                ? "Description"
                : type === "projects"
                ? "Our Contribution"
                : type === "events"
                ? "Introduction"
                : "Main Content"}
            </label>
            <textarea
              rows={7}
              value={String(
                type === "products"
                  ? form.description || ""
                  : type === "projects"
                  ? form.contribution || ""
                  : type === "events"
                  ? form.introduction || ""
                  : form.body || ""
              )}
              onChange={(e) =>
                setField(
                  type === "products"
                    ? "description"
                    : type === "projects"
                    ? "contribution"
                    : type === "events"
                    ? "introduction"
                    : "body",
                  e.target.value
                )
              }
              className="w-full bg-[#0a0d13] border border-white/15 p-3.5 text-sm text-[#f3f5f8] focus:border-[#38e8ff] focus:outline-none"
            />
          </div>

          {/* Cohorts Section for Training Programmes (Screen 38) */}
          {type === "training" && !isNew && (
            <div className="border-t border-white/[0.08] pt-6 space-y-5">
              <p className="mono-kicker text-[#38e8ff]">COHORTS</p>
              <p className="text-xs text-[#6c7a8e]">
                Only confirmed details should be published. A programme can
                remain available for enquiries without a cohort.
              </p>

              {cohorts.length > 0 && (
                <div className="divide-y divide-white/[0.06] border border-white/10">
                  {cohorts.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 flex flex-wrap items-center justify-between gap-3 text-sm"
                    >
                      <div>
                        <p className="font-medium text-[#f3f5f8]">{c.name}</p>
                        <p className="font-mono text-[11px] text-[#6c7a8e]">
                          {c.deliveryFormat} · {c.timezone} · {c.status}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="Cohort Name"
                  value={newCohortName}
                  onChange={(e) => setNewCohortName(e.target.value)}
                  className="bg-[#0a0d13] border border-white/15 px-3 py-2 text-xs text-[#f3f5f8]"
                />
                <input
                  type="text"
                  placeholder="Delivery Format"
                  value={newCohortFormat}
                  onChange={(e) => setNewCohortFormat(e.target.value)}
                  className="bg-[#0a0d13] border border-white/15 px-3 py-2 text-xs text-[#f3f5f8]"
                />
                <input
                  type="datetime-local"
                  value={newCohortStart}
                  onChange={(e) => setNewCohortStart(e.target.value)}
                  className="bg-[#0a0d13] border border-white/15 px-3 py-2 text-xs text-[#f3f5f8]"
                />
                <button
                  type="button"
                  onClick={handleAddCohort}
                  className="daw-cta-secondary text-xs py-2 justify-center"
                >
                  Add Cohort
                </button>
              </div>
            </div>
          )}

          {/* Event Cancel Action (Screen 39) */}
          {type === "events" && !isNew && isOwner && form.status !== "CANCELLED" && (
            <div className="border-t border-white/[0.08] pt-6">
              <button
                type="button"
                onClick={() => setCancelEventPrompt(true)}
                className="border border-[#ff3b9a]/50 px-4 py-2 font-mono text-xs text-[#ff3b9a] hover:bg-[#ff3b9a]/10"
              >
                Cancel This Event
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2 — SEARCH PREVIEW */}
      {tab === "seo" && (
        <div className="daw-chassis p-6 sm:p-8 space-y-6">
          <div>
            <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
              Search Title
            </label>
            <input
              type="text"
              value={String(form.seoTitle || form.title || "")}
              onChange={(e) => setField("seoTitle", e.target.value)}
              className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
            />
          </div>
          <div>
            <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
              Search Description
            </label>
            <textarea
              rows={3}
              value={String(form.seoDescription || form.summary || form.shortSummary || "")}
              onChange={(e) => setField("seoDescription", e.target.value)}
              className="w-full bg-[#0a0d13] border border-white/15 p-3.5 text-sm text-[#f3f5f8]"
            />
          </div>
        </div>
      )}

      {/* TAB 3 — PUBLICATION & SOURCE NOTES */}
      {tab === "publication" && (
        <div className="daw-chassis p-6 sm:p-8 space-y-6">
          <div>
            <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
              Internal Source / Approval Notes
            </label>
            <textarea
              rows={4}
              value={String(form.approvalNotes || form.sourceNotes || form.rightsNotes || "")}
              onChange={(e) =>
                setField(
                  type === "products" ? "rightsNotes" : "approvalNotes",
                  e.target.value
                )
              }
              placeholder="Document source verification date and owner sign-off notes…"
              className="w-full bg-[#0a0d13] border border-white/15 p-3.5 text-sm text-[#f3f5f8]"
            />
          </div>
        </div>
      )}

      {/* TAB 4 — REVISION HISTORY & RESTORE (Screen 48) */}
      {tab === "history" && (
        <div className="daw-chassis overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] font-mono text-[11px] uppercase text-[#6c7a8e]">
                <th className="py-3.5 px-5">Version</th>
                <th className="py-3.5 px-4">Changed By</th>
                <th className="py-3.5 px-4">Changed On</th>
                <th className="py-3.5 px-4">Change Summary</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {revisions.map((rev) => (
                <tr key={rev.id}>
                  <td className="py-3.5 px-5 font-mono text-[#38e8ff]">
                    v{rev.version}
                  </td>
                  <td className="py-3.5 px-4">{rev.authorName}</td>
                  <td className="py-3.5 px-4 font-mono text-xs text-[#6c7a8e]">
                    {new Date(rev.createdAt).toLocaleString("en-GB")}
                  </td>
                  <td className="py-3.5 px-4 text-[#9aa7ba]">
                    {rev.changeSummary}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <button
                      type="button"
                      onClick={() => setRestoreTarget(rev)}
                      className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-1.5 font-mono text-[11px] text-[#f3f5f8] hover:border-[#38e8ff]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Restore as New Revision</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Unsaved Changes Dialog (Screen 36) */}
      {leavePrompt && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div className="daw-chassis max-w-md w-full p-6 space-y-5">
            <h2 className="font-display font-bold text-xl">
              Leave without saving?
            </h2>
            <p className="text-sm text-[#9aa7ba]">
              Your unsaved changes will be lost.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setLeavePrompt(false)}
                className="daw-cta-secondary text-xs py-2"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={() => router.push(backHref)}
                className="border border-[#ff3b9a] bg-[#ff3b9a]/15 px-4 py-2 font-mono text-xs text-[#f3f5f8]"
              >
                Leave Without Saving
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Conflict Dialog (Screen 36 — 409) */}
      {conflictData && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div className="daw-chassis max-w-md w-full p-6 space-y-5 border-[#f59e0b]/60">
            <h2 className="font-display font-bold text-xl">
              A newer version has been saved.
            </h2>
            <p className="text-sm text-[#9aa7ba]">
              Review the latest version before saving your changes.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConflictData(null)}
                className="daw-cta-secondary text-xs py-2"
              >
                Return to My Changes
              </button>
              <button
                type="button"
                onClick={() => {
                  setForm(conflictData);
                  setConflictData(null);
                  setDirty(false);
                }}
                className="daw-cta-primary text-xs py-2"
              >
                View Latest Version
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Restore Revision Dialog (Screen 48) */}
      {restoreTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div className="daw-chassis max-w-md w-full p-6 space-y-5">
            <div className="flex items-center gap-2 text-[#38e8ff] mono-kicker text-xs">
              <History className="h-4 w-4" />
              <span>RESTORE VERSION {restoreTarget.version}</span>
            </div>
            <h2 className="font-display font-bold text-xl">
              Restore this version?
            </h2>
            <p className="text-sm text-[#9aa7ba]">
              A new revision will be created from the selected version. Existing
              history will remain available.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setRestoreTarget(null)}
                className="daw-cta-secondary text-xs py-2"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleRestore(restoreTarget)}
                className="daw-cta-primary text-xs py-2"
              >
                Restore as New Revision
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Event Dialog (Screen 39) */}
      {cancelEventPrompt && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div className="daw-chassis max-w-md w-full p-6 space-y-5">
            <h2 className="font-display font-bold text-xl">
              Cancel this event?
            </h2>
            <p className="text-sm text-[#9aa7ba]">
              The public page will show that the event has been cancelled and
              registration will close.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setCancelEventPrompt(false)}
                className="daw-cta-secondary text-xs py-2"
              >
                Keep Event
              </button>
              <button
                type="button"
                onClick={() => {
                  setCancelEventPrompt(false);
                  save("CANCELLED");
                }}
                className="border border-[#ff3b9a] bg-[#ff3b9a]/20 px-4 py-2 font-mono text-xs text-[#f3f5f8]"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
