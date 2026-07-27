"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { allReturns } from "@/lib/mockData";
import { StatusPill, UrgencyDot } from "@/components/ui";
import { ReturnStatus } from "@/lib/types";

const STATUS_OPTIONS: { value: ReturnStatus | "all"; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "not_started", label: "Not started" },
  { value: "gathering_documents", label: "Gathering documents" },
  { value: "in_preparation", label: "In preparation" },
  { value: "pending_review", label: "Pending review" },
  { value: "client_action_needed", label: "Client action needed" },
  { value: "ready_to_file", label: "Ready to file" },
  { value: "filed", label: "Filed" },
];

export default function ReturnsListPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ReturnStatus | "all">("all");
  const [entity, setEntity] = useState<"all" | "Individual" | "Business">("all");
  const [visible, setVisible] = useState(40);

  const filtered = useMemo(() => {
    return allReturns.filter((r) => {
      if (status !== "all" && r.status !== status) return false;
      if (entity !== "all" && r.entityType !== entity) return false;
      if (query && !r.clientName.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [query, status, entity]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="font-display text-2xl font-semibold text-ledger-navy mb-1">All returns</h1>
      <p className="text-ledger-inkSoft text-sm mb-6 figure">
        {filtered.length.toLocaleString()} of {allReturns.length.toLocaleString()} returns
      </p>

      <div className="flex flex-wrap gap-3 mb-5">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by client name…"
          className="flex-1 min-w-[220px] px-3 py-2 rounded border border-ledger-line bg-white text-sm focus-ring"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as ReturnStatus | "all")}
          className="px-3 py-2 rounded border border-ledger-line bg-white text-sm focus-ring"
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <select
          value={entity}
          onChange={(e) => setEntity(e.target.value as any)}
          className="px-3 py-2 rounded border border-ledger-line bg-white text-sm focus-ring"
        >
          <option value="all">Individual + Business</option>
          <option value="Individual">Individual only</option>
          <option value="Business">Business only</option>
        </select>
      </div>

      <div className="border border-ledger-line rounded-lg overflow-hidden bg-white">
        <div className="grid grid-cols-[1fr_120px_140px_140px_100px] gap-4 px-4 py-2 text-xs uppercase tracking-wide text-ledger-inkSoft border-b border-ledger-line bg-ledger-paperDim/40">
          <span>Client</span>
          <span>Entity</span>
          <span>Preparer</span>
          <span>Status</span>
          <span>Due</span>
        </div>
        {filtered.slice(0, visible).map((r) => (
          <Link
            key={r.id}
            href={`/returns/${r.id}`}
            className="grid grid-cols-[1fr_120px_140px_140px_100px] gap-4 px-4 py-2.5 items-center border-b last:border-b-0 border-ledger-line hover:bg-ledger-paperDim/30 transition-colors text-sm focus-ring"
          >
            <span className="flex items-center gap-2 truncate">
              <UrgencyDot urgency={r.urgency} />
              {r.clientName}
            </span>
            <span className="text-ledger-inkSoft text-xs">{r.entityType}</span>
            <span className="text-ledger-inkSoft text-xs truncate">{r.assignedPreparer}</span>
            <StatusPill status={r.status} />
            <span className="text-ledger-inkSoft text-xs figure">{r.dueDate}</span>
          </Link>
        ))}
        {filtered.length === 0 && <p className="p-6 text-sm text-ledger-inkSoft">No returns match those filters.</p>}
      </div>

      {visible < filtered.length && (
        <button
          onClick={() => setVisible((v) => v + 40)}
          className="mt-4 text-sm text-ledger-navy underline focus-ring"
        >
          Show more ({filtered.length - visible} remaining)
        </button>
      )}
    </div>
  );
}
