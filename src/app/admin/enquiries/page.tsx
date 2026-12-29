import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Download } from "lucide-react";
import { canExportData, getCurrentStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/admin/sign-in");
  if (staff.role === "EDITOR") redirect("/admin/access-denied");

  const enquiries = await prisma.enquiry.findMany({
    include: { assignedTo: { select: { displayName: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <AdminShell staff={staff}>
      <div className="space-y-8">
        <div className="border-b border-white/[0.08] pb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mono-kicker text-[#ff3b9a]">LEAD OPERATIONS</p>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl mt-1">
              Enquiries
            </h1>
            <p className="text-sm text-[#9aa7ba] mt-1">
              Review new messages and track follow-up.
            </p>
          </div>

          {canExportData(staff.role) && (
            <a
              href="/api/admin/enquiries?format=csv"
              download="ics-enquiries.csv"
              className="daw-cta-secondary text-xs py-2.5"
            >
              <Download className="h-3.5 w-3.5 text-[#38e8ff]" />
              <span>Export CSV</span>
            </a>
          )}
        </div>

        {enquiries.length === 0 ? (
          <div className="daw-chassis p-10 text-center text-sm text-[#9aa7ba]">
            No enquiries have been received yet.
          </div>
        ) : (
          <div className="daw-chassis overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] font-mono text-[11px] uppercase text-[#6c7a8e]">
                  <th className="py-3.5 px-5">Name / Organisation</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Assigned To</th>
                  <th className="py-3.5 px-4">Received</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {enquiries.map((enq) => (
                  <tr key={enq.id} className="hover:bg-white/[0.02]">
                    <td className="py-4 px-5">
                      <Link
                        href={`/admin/enquiries/${enq.id}`}
                        className="font-medium text-[#f3f5f8] hover:text-[#38e8ff]"
                      >
                        {enq.name}
                      </Link>
                      {enq.organisation && (
                        <p className="text-xs text-[#6c7a8e]">
                          {enq.organisation}
                        </p>
                      )}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-[#9aa7ba]">
                      {enq.category}
                    </td>
                    <td className="py-4 px-4">
                      <span className="border border-[#38e8ff]/40 bg-[#38e8ff]/10 px-2 py-0.5 font-mono text-[10px] text-[#38e8ff]">
                        {enq.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-[#9aa7ba]">
                      {enq.assignedTo?.displayName || "Unassigned"}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-[#6c7a8e]">
                      {enq.createdAt.toLocaleDateString("en-GB")}
                    </td>
                    <td className="py-4 px-5 text-right">
                      <Link
                        href={`/admin/enquiries/${enq.id}`}
                        className="border border-white/15 px-3 py-1.5 font-mono text-[11px] text-[#f3f5f8] hover:border-[#38e8ff]"
                      >
                        Open Enquiry
                      </Link>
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
