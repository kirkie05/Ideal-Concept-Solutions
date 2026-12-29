import React from "react";
import { redirect } from "next/navigation";
import { getCurrentStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminAuditPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/admin/sign-in");

  const where =
    staff.role === "OWNER_ADMIN"
      ? {}
      : staff.role === "EDITOR"
      ? { actorId: staff.id }
      : { targetType: { in: ["Enquiry", "Subscriber", "EmailJob"] } };

  const events = await prisma.auditEvent.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 150,
  });

  return (
    <AdminShell staff={staff}>
      <div className="space-y-8">
        <div className="border-b border-white/[0.08] pb-6">
          <p className="mono-kicker text-[#38e8ff]">ACCOUNTABILITY</p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl mt-1">
            Audit History
          </h1>
          <p className="text-sm text-[#9aa7ba] mt-1">
            Review administrative actions and access-sensitive changes.
          </p>
        </div>

        <p className="border border-white/10 bg-[#0c1017] px-4 py-3 text-xs font-mono text-[#9aa7ba]">
          Audit entries describe actions and outcomes. Access is restricted to
          authorised staff.
        </p>

        {events.length === 0 ? (
          <div className="daw-chassis p-10 text-center text-sm text-[#9aa7ba]">
            No actions match these filters.
          </div>
        ) : (
          <div className="daw-chassis overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] font-mono text-[11px] uppercase text-[#6c7a8e]">
                  <th className="py-3.5 px-5">Time</th>
                  <th className="py-3.5 px-4">Staff Member</th>
                  <th className="py-3.5 px-4">Action</th>
                  <th className="py-3.5 px-4">Record</th>
                  <th className="py-3.5 px-5 text-right">Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {events.map((ev) => (
                  <tr key={ev.id}>
                    <td className="py-3.5 px-5 font-mono text-xs text-[#6c7a8e]">
                      {ev.createdAt.toLocaleString("en-GB")}
                    </td>
                    <td className="py-3.5 px-4 text-[#f3f5f8]">
                      {ev.actorEmail}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#38e8ff]">
                      {ev.action}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#9aa7ba]">
                      {ev.targetType}
                      {ev.targetId ? ` · ${ev.targetId.slice(0, 12)}` : ""}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <span
                        className={`border px-2 py-0.5 font-mono text-[10px] ${
                          ev.outcome === "SUCCESS"
                            ? "border-[#38e8ff]/50 text-[#38e8ff]"
                            : "border-[#ff3b9a]/50 text-[#ff3b9a]"
                        }`}
                      >
                        {ev.outcome}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
