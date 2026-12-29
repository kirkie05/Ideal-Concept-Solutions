"use client";

import React, { useState } from "react";
import { UserPlus, CheckCircle2, AlertCircle } from "lucide-react";

interface StaffRow {
  id: string;
  email: string;
  displayName: string;
  role: string;
  enabled: boolean;
  lastSignInAt: string | null;
}

export function TeamClient({ initialUsers }: { initialUsers: StaffRow[] }) {
  const [users, setUsers] = useState(initialUsers);
  const [showAdd, setShowAdd] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("EDITOR");
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/admin/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayName, email, role, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", msg: data.error || "Could not add staff member." });
      return;
    }
    setUsers((prev) => [...prev, { ...data.user, lastSignInAt: null }]);
    setDisplayName("");
    setEmail("");
    setPassword("");
    setShowAdd(false);
    setFeedback({ type: "ok", msg: "Staff member added." });
  }

  async function handleUpdate(id: string, patch: { role?: string; enabled?: boolean }) {
    setFeedback(null);
    const res = await fetch("/api/admin/team", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", msg: data.error || "Could not update access." });
      return;
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, ...data.user } : u))
    );
    setFeedback({ type: "ok", msg: "Staff access updated." });
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-white/[0.08] pb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mono-kicker text-[#38e8ff]">SECURITY &amp; RBAC</p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl mt-1">
            Team &amp; Access
          </h1>
          <p className="text-sm text-[#9aa7ba] mt-1">
            Manage staff access to the ICS workspace.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="daw-cta-primary text-xs py-2.5"
        >
          <UserPlus className="h-3.5 w-3.5 text-[#38e8ff]" />
          <span>{showAdd ? "Cancel" : "Add Staff Member"}</span>
        </button>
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

      {showAdd && (
        <form onSubmit={handleAdd} className="daw-chassis p-6 space-y-5">
          <h2 className="font-display font-bold text-xl">Add Staff Member</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Display Name *
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-[#0a0d13] border border-white/15 px-3 py-2 text-sm text-[#f3f5f8]"
              />
            </div>
            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#0a0d13] border border-white/15 px-3 py-2 text-sm text-[#f3f5f8]"
              />
            </div>
            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-[#0a0d13] border border-white/15 px-3 py-2 text-sm text-[#f3f5f8]"
              >
                <option value="OWNER_ADMIN">Owner/Admin</option>
                <option value="EDITOR">Editor</option>
                <option value="OPERATIONS">Operations</option>
              </select>
            </div>
            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Initial Password (min 10 chars) *
              </label>
              <input
                type="password"
                required
                minLength={10}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#0a0d13] border border-white/15 px-3 py-2 text-sm text-[#f3f5f8]"
              />
            </div>
          </div>
          <button type="submit" className="daw-cta-primary text-xs py-2.5">
            Create Staff Account
          </button>
        </form>
      )}

      {/* Role Guidance */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="daw-chassis p-4 space-y-1">
          <p className="mono-kicker text-[#38e8ff]">OWNER / ADMIN</p>
          <p className="text-[#9aa7ba]">
            Manage publishing, staff, integrations and business records.
          </p>
        </div>
        <div className="daw-chassis p-4 space-y-1">
          <p className="mono-kicker text-[#8b5cf6]">EDITOR</p>
          <p className="text-[#9aa7ba]">
            Prepare content drafts and submit them for review.
          </p>
        </div>
        <div className="daw-chassis p-4 space-y-1">
          <p className="mono-kicker text-[#f59e0b]">OPERATIONS</p>
          <p className="text-[#9aa7ba]">
            Manage enquiries and authorised operational records.
          </p>
        </div>
      </div>

      {/* Staff Table */}
      <div className="daw-chassis overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-white/[0.08] font-mono text-[11px] uppercase text-[#6c7a8e]">
              <th className="py-3.5 px-5">Name / Email</th>
              <th className="py-3.5 px-4">Role</th>
              <th className="py-3.5 px-4">Access Status</th>
              <th className="py-3.5 px-4">Last Sign-in</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="py-4 px-5">
                  <p className="font-medium text-[#f3f5f8]">{u.displayName}</p>
                  <p className="font-mono text-xs text-[#6c7a8e]">{u.email}</p>
                </td>
                <td className="py-4 px-4">
                  <select
                    aria-label={`Role for ${u.displayName}`}
                    value={u.role}
                    onChange={(e) => handleUpdate(u.id, { role: e.target.value })}
                    className="bg-[#0a0d13] border border-white/15 px-2.5 py-1 text-xs text-[#f3f5f8]"
                  >
                    <option value="OWNER_ADMIN">Owner/Admin</option>
                    <option value="EDITOR">Editor</option>
                    <option value="OPERATIONS">Operations</option>
                  </select>
                </td>
                <td className="py-4 px-4">
                  <span
                    className={`border px-2 py-0.5 font-mono text-[10px] ${
                      u.enabled
                        ? "border-[#38e8ff]/50 text-[#38e8ff]"
                        : "border-[#ff3b9a]/50 text-[#ff3b9a]"
                    }`}
                  >
                    {u.enabled ? "ACTIVE" : "DISABLED"}
                  </span>
                </td>
                <td className="py-4 px-4 font-mono text-xs text-[#6c7a8e]">
                  {u.lastSignInAt
                    ? new Date(u.lastSignInAt).toLocaleDateString("en-GB")
                    : "Never"}
                </td>
                <td className="py-4 px-5 text-right">
                  <button
                    type="button"
                    onClick={() => handleUpdate(u.id, { enabled: !u.enabled })}
                    className="border border-white/15 px-3 py-1.5 font-mono text-[11px] text-[#9aa7ba] hover:border-[#ff3b9a] hover:text-[#ff3b9a]"
                  >
                    {u.enabled ? "Disable Access" : "Re-enable Access"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
