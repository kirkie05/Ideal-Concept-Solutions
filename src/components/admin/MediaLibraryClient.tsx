"use client";

import React, { useState } from "react";
import { Upload, Trash2, ExternalLink, AlertCircle, CheckCircle2 } from "lucide-react";
import type { StaffRole } from "@/lib/auth";

interface MediaRow {
  id: string;
  displayName: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  purpose: string;
  visibility: string;
  rightsStatus: string;
  altText: string;
  caption: string;
  createdAt: string;
}

export function MediaLibraryClient({
  initialItems,
  role,
}: {
  initialItems: MediaRow[];
  role: StaffRole;
}) {
  const [items, setItems] = useState(initialItems);
  const [showUpload, setShowUpload] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [purpose, setPurpose] = useState("WEBSITE_IMAGE");
  const [visibility, setVisibility] = useState("PUBLIC");
  const [rightsStatus, setRightsStatus] = useState("PENDING");
  const [altText, setAltText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  const canUpload = role === "OWNER_ADMIN" || role === "EDITOR";
  const canDelete = role === "OWNER_ADMIN";

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setFeedback(null);

    const fd = new FormData();
    fd.append("file", file);
    fd.append("displayName", displayName || file.name);
    fd.append("purpose", purpose);
    fd.append(
      "visibility",
      purpose === "RESTRICTED_SOURCE" ? "RESTRICTED" : visibility
    );
    fd.append("rightsStatus", rightsStatus);
    fd.append("altText", altText);

    try {
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "err",
          msg:
            data.error ||
            "The file could not be uploaded. Check the format and size, then try again.",
        });
        setUploading(false);
        return;
      }
      setItems((prev) => [data.item, ...prev]);
      setFile(null);
      setDisplayName("");
      setAltText("");
      setShowUpload(false);
      setFeedback({ type: "ok", msg: "File uploaded." });
    } catch {
      setFeedback({
        type: "err",
        msg: "The file could not be uploaded. Check the format and size, then try again.",
      });
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: string) {
    setFeedback(null);
    const res = await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", msg: data.error || "Could not delete file." });
      return;
    }
    setItems((prev) => prev.filter((x) => x.id !== id));
    setFeedback({ type: "ok", msg: "File deleted." });
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-white/[0.08] pb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mono-kicker text-[#38e8ff]">ASSET GOVERNANCE</p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl mt-1">
            Media Library
          </h1>
          <p className="text-sm text-[#9aa7ba] mt-1">
            Manage approved images, public samples and restricted source files.
          </p>
        </div>

        {canUpload && (
          <button
            type="button"
            onClick={() => setShowUpload((v) => !v)}
            className="daw-cta-primary text-xs py-2.5"
          >
            <Upload className="h-4 w-4 text-[#38e8ff]" />
            <span>{showUpload ? "Cancel Upload" : "Upload File"}</span>
          </button>
        )}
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

      {showUpload && (
        <form onSubmit={handleUpload} className="daw-chassis p-6 sm:p-8 space-y-5">
          <h2 className="font-display font-bold text-xl">Upload a file</h2>
          <p className="text-xs font-mono text-[#6c7a8e]">
            Supported: PNG, JPEG, WebP (up to 10 MB) and reviewed PDFs (up to 25 MB). SVG/HTML uploads are blocked.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Choose File *
              </label>
              <input
                type="file"
                required
                accept="image/png,image/jpeg,image/webp,application/pdf"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="w-full text-sm text-[#9aa7ba]"
              />
            </div>

            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Optional display title"
                className="w-full bg-[#0a0d13] border border-white/15 px-3 py-2 text-sm text-[#f3f5f8]"
              />
            </div>

            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Purpose
              </label>
              <select
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full bg-[#0a0d13] border border-white/15 px-3 py-2 text-sm text-[#f3f5f8]"
              >
                <option value="WEBSITE_IMAGE">Website Image</option>
                <option value="PUBLIC_SAMPLE">Public Sample</option>
                <option value="PUBLIC_COMPANY_PROFILE">Public Company Profile</option>
                <option value="RESTRICTED_SOURCE">Restricted Source (Never Public)</option>
              </select>
            </div>

            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Visibility
              </label>
              <select
                value={purpose === "RESTRICTED_SOURCE" ? "RESTRICTED" : visibility}
                disabled={purpose === "RESTRICTED_SOURCE"}
                onChange={(e) => setVisibility(e.target.value)}
                className="w-full bg-[#0a0d13] border border-white/15 px-3 py-2 text-sm text-[#f3f5f8] disabled:opacity-60"
              >
                <option value="PUBLIC">Public</option>
                <option value="RESTRICTED">Restricted</option>
              </select>
            </div>

            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Rights Status
              </label>
              <select
                value={rightsStatus}
                onChange={(e) => setRightsStatus(e.target.value)}
                className="w-full bg-[#0a0d13] border border-white/15 px-3 py-2 text-sm text-[#f3f5f8]"
              >
                <option value="APPROVED">Approved</option>
                <option value="ILLUSTRATIVE">Illustrative</option>
                <option value="PENDING">Pending</option>
              </select>
            </div>

            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Alternative Text
              </label>
              <input
                type="text"
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                placeholder="Describe image for screen readers"
                className="w-full bg-[#0a0d13] border border-white/15 px-3 py-2 text-sm text-[#f3f5f8]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="daw-cta-primary text-xs py-2.5"
          >
            {uploading ? "Uploading…" : "Upload"}
          </button>
        </form>
      )}

      {items.length === 0 ? (
        <div className="daw-chassis p-10 text-center text-sm text-[#9aa7ba]">
          No media files have been added yet.
        </div>
      ) : (
        <div className="daw-chassis overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] font-mono text-[11px] uppercase text-[#6c7a8e]">
                <th className="py-3.5 px-5">File</th>
                <th className="py-3.5 px-4">Purpose</th>
                <th className="py-3.5 px-4">Visibility</th>
                <th className="py-3.5 px-4">Rights</th>
                <th className="py-3.5 px-4">Size</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {items.map((m) => (
                <tr key={m.id}>
                  <td className="py-3.5 px-5">
                    <p className="font-medium text-[#f3f5f8]">{m.displayName}</p>
                    <p className="font-mono text-[11px] text-[#6c7a8e]">
                      {m.mimeType}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-[#9aa7ba]">
                    {m.purpose}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`border px-2 py-0.5 font-mono text-[10px] ${
                        m.visibility === "RESTRICTED"
                          ? "border-[#ff3b9a]/50 text-[#ff3b9a]"
                          : "border-[#38e8ff]/50 text-[#38e8ff]"
                      }`}
                    >
                      {m.visibility}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-[#9aa7ba]">
                    {m.rightsStatus}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-[#6c7a8e]">
                    {(m.sizeBytes / 1024).toFixed(1)} KB
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <div className="inline-flex gap-2">
                      <a
                        href={`/api/media/${m.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="border border-white/15 p-1.5 text-[#9aa7ba] hover:text-[#38e8ff]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => handleDelete(m.id)}
                          className="border border-white/15 p-1.5 text-[#9aa7ba] hover:border-[#ff3b9a] hover:text-[#ff3b9a]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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
