"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, ExternalLink, Archive, CheckCircle2, AlertCircle } from "lucide-react";
import type { StaffRole } from "@/lib/auth";

export interface AdminListItem {
  id: string;
  slug: string;
  title: string;
  status: string;
  extraMeta?: string;
  updatedByName: string;
  updatedAt: string;
  version: number;
  publicHref?: string;
}

interface ContentListClientProps {
  type:
    | "content"
    | "services"
    | "projects"
    | "products"
    | "training"
    | "events"
    | "insights";
  heading: string;
  intro: string;
  createLabel: string;
  role: StaffRole;
  initialItems: AdminListItem[];
}

export function ContentListClient({
  type,
  heading,
  intro,
  createLabel,
  role,
  initialItems,
}: ContentListClientProps) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [archiveTarget, setArchiveTarget] = useState<AdminListItem | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  const isOwner = role === "OWNER_ADMIN";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.slug.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [items, query, statusFilter]);

  async function handleQuickTransition(
    item: AdminListItem,
    nextStatus: string
  ) {
    setFeedback(null);
    const res = await fetch(`/api/admin/content/${type}/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: nextStatus,
        expectedVersion: item.version,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({
        type: "err",
        msg: data.error || "Your changes could not be saved. Please try again.",
      });
      return;
    }

    setItems((prev) =>
      prev.map((x) =>
        x.id === item.id
          ? { ...x, status: nextStatus, version: data.item?.version ?? x.version + 1 }
          : x
      )
    );
    setArchiveTarget(null);
    setFeedback({
      type: "ok",
      msg:
        nextStatus === "ARCHIVED"
          ? "Record archived."
          : nextStatus === "PUBLISHED"
          ? "Content published."
          : "Submitted for review.",
    });
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-white/[0.08] pb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mono-kicker text-[#38e8ff]">CONTENT MANAGEMENT</p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl mt-1">
            {heading}
          </h1>
          <p className="text-sm text-[#9aa7ba] mt-1">{intro}</p>
        </div>

        <Link
          href={`/admin/editor/${type}/new`}
          className="daw-cta-primary text-xs py-2.5"
        >
          <Plus className="h-4 w-4 text-[#38e8ff]" />
          <span>{createLabel}</span>
        </Link>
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

      {/* Search & Filter Bar */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-[#6c7a8e] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${heading.toLowerCase()}…`}
            className="w-full bg-[#0b0f16] border border-white/15 pl-10 pr-4 py-2.5 text-sm text-[#f3f5f8] focus:border-[#38e8ff] focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-[#0b0f16] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8] focus:border-[#38e8ff] focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="IN_REVIEW">In Review</option>
          <option value="PUBLISHED">Published</option>
          <option value="PLANNED">Planned</option>
          <option value="OPEN">Open</option>
          <option value="CLOSED">Closed</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>

      {/* Table */}
      {items.length === 0 ? (
        <div className="daw-chassis p-10 text-center space-y-3">
          <p className="text-base text-[#f3f5f8]">
            No {heading.toLowerCase()} have been added yet.
          </p>
          <Link
            href={`/admin/editor/${type}/new`}
            className="daw-cta-secondary text-xs"
          >
            <span>{createLabel}</span>
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="daw-chassis p-10 text-center space-y-3">
          <p className="text-base text-[#f3f5f8]">
            No records match your search. Try another term or clear the filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setStatusFilter("ALL");
            }}
            className="daw-cta-secondary text-xs"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="daw-chassis overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.08] font-mono text-[11px] uppercase text-[#6c7a8e]">
                <th className="py-3.5 px-5">Title</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Updated By</th>
                <th className="py-3.5 px-4">Last Updated</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-sm">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-white/[0.02]">
                  <td className="py-4 px-5">
                    <Link
                      href={`/admin/editor/${type}/${item.id}`}
                      className="font-medium text-[#f3f5f8] hover:text-[#38e8ff]"
                    >
                      {item.title}
                    </Link>
                    <p className="font-mono text-[11px] text-[#6c7a8e] mt-0.5">
                      /{item.slug}
                      {item.extraMeta ? ` · ${item.extraMeta}` : ""}
                    </p>
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className={`inline-block border px-2 py-0.5 font-mono text-[10px] uppercase ${
                        item.status === "PUBLISHED" || item.status === "OPEN"
                          ? "border-[#38e8ff]/50 bg-[#38e8ff]/10 text-[#38e8ff]"
                          : item.status === "IN_REVIEW"
                          ? "border-[#f59e0b]/50 bg-[#f59e0b]/10 text-[#f59e0b]"
                          : item.status === "ARCHIVED" || item.status === "CANCELLED"
                          ? "border-white/15 text-[#6c7a8e]"
                          : "border-white/20 text-[#9aa7ba]"
                      }`}
                    >
                      {item.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-[#9aa7ba]">
                    {item.updatedByName}
                  </td>
                  <td className="py-4 px-4 font-mono text-xs text-[#6c7a8e]">
                    {new Date(item.updatedAt).toLocaleDateString("en-GB")}
                  </td>
                  <td className="py-4 px-5">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/editor/${type}/${item.id}`}
                        className="border border-white/15 px-2.5 py-1.5 font-mono text-[11px] text-[#f3f5f8] hover:border-[#38e8ff]"
                      >
                        Edit
                      </Link>
                      {item.publicHref && item.status === "PUBLISHED" && (
                        <Link
                          href={item.publicHref}
                          target="_blank"
                          title="Preview live page"
                          className="border border-white/15 p-1.5 text-[#9aa7ba] hover:text-[#38e8ff]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      )}
                      {item.status === "DRAFT" && (
                        <button
                          type="button"
                          onClick={() =>
                            handleQuickTransition(item, "IN_REVIEW")
                          }
                          className="border border-[#f59e0b]/40 px-2.5 py-1.5 font-mono text-[11px] text-[#f59e0b] hover:bg-[#f59e0b]/10"
                        >
                          Submit
                        </button>
                      )}
                      {isOwner &&
                        item.status !== "PUBLISHED" &&
                        item.status !== "ARCHIVED" &&
                        type !== "events" && (
                          <button
                            type="button"
                            onClick={() =>
                              handleQuickTransition(item, "PUBLISHED")
                            }
                            className="border border-[#38e8ff]/50 px-2.5 py-1.5 font-mono text-[11px] text-[#38e8ff] hover:bg-[#38e8ff]/10"
                          >
                            Publish
                          </button>
                        )}
                      {isOwner && item.status !== "ARCHIVED" && (
                        <button
                          type="button"
                          onClick={() => setArchiveTarget(item)}
                          title="Archive record"
                          className="border border-white/15 p-1.5 text-[#9aa7ba] hover:border-[#ff3b9a] hover:text-[#ff3b9a]"
                        >
                          <Archive className="h-3.5 w-3.5" />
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

      {/* Screen 50 — Archive Confirmation Dialog */}
      {archiveTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div className="daw-chassis max-w-md w-full p-6 space-y-5">
            <h2 className="font-display font-bold text-xl text-[#f3f5f8]">
              Archive this record?
            </h2>
            <p className="text-sm text-[#9aa7ba] leading-relaxed">
              &ldquo;{archiveTarget.title}&rdquo; will be removed from active
              public listings. Its history will remain available to authorised
              staff.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setArchiveTarget(null)}
                className="daw-cta-secondary text-xs py-2"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() =>
                  handleQuickTransition(archiveTarget, "ARCHIVED")
                }
                className="border border-[#ff3b9a] bg-[#ff3b9a]/15 px-4 py-2 font-mono text-xs text-[#f3f5f8] hover:bg-[#ff3b9a]/25"
              >
                Archive Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
