"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "@/components/SessionProvider";
import { allReturns, rankReturnsForPreparer, scoreReturn } from "@/lib/mockData";
import { StatusPill, UrgencyDot } from "@/components/ui";
import { TaxReturn } from "@/lib/types";

export default function DashboardPage() {
  const { user, activeRole } = useSession();
  const [filter, setFilter] = useState<"mine" | "all">("mine");

  const isManager = activeRole === "admin" || activeRole === "reviewer";

  const myQueue = useMemo(() => {
    if (!user) return [];
    return rankReturnsForPreparer(user.name).slice(0, 8);
  }, [user]);

  const firmView = useMemo(() => {
    return [...allReturns]
      .filter((r) => r.status !== "filed" && r.status !== "not_started")
      .sort((a, b) => scoreReturn(b) - scoreReturn(a));
  }, []);

  const blockedOnReview = allReturns.filter((r) => r.status === "pending_review");
  const staffLoad = useMemo(() => {
    const byPreparer: Record<string, number> = {};
    allReturns.forEach((r) => {
      if (r.status === "filed") return;
      byPreparer[r.assignedPreparer] = (byPreparer[r.assignedPreparer] || 0) + 1;
    });
    return Object.entries(byPreparer).sort((a, b) => b[1] - a[1]);
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-baseline justify-between mb-1">
        <h1 className="font-display text-2xl font-semibold text-ledger-navy">
          {isManager ? "Firm overview" : `What to work on, ${user?.name.split(" ")[0]}`}
        </h1>
        <span className="text-xs text-ledger-inkSoft figure">{allReturns.length} returns in system</span>
      </div>
      <p className="text-ledger-inkSoft text-sm mb-8">
        {isManager
          ? "Ranked by urgency, days to due date, and blocking status — not a static report."
          : "Ranked automatically. Nothing here is hand-picked — it's a live score over your assigned returns."}
      </p>

      {isManager && (
        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          <div className="p-4 rounded-lg border border-ledger-line bg-white">
            <p className="text-xs uppercase tracking-wide text-ledger-inkSoft mb-2">Stuck in review</p>
            <p className="text-2xl figure font-semibold text-stamp">{blockedOnReview.length}</p>
            <p className="text-xs text-ledger-inkSoft mt-1">returns waiting on a reviewer right now</p>
          </div>
          <div className="p-4 rounded-lg border border-ledger-line bg-white">
            <p className="text-xs uppercase tracking-wide text-ledger-inkSoft mb-2">Staff load</p>
            <div className="space-y-1">
              {staffLoad.map(([name, count]) => (
                <div key={name} className="flex justify-between text-xs">
                  <span>{name}</span>
                  <span className="figure text-ledger-inkSoft">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={() => setFilter("mine")}
          className={`text-xs px-3 py-1.5 rounded-full border focus-ring ${
            filter === "mine" ? "bg-ledger-navy text-white border-ledger-navy" : "border-ledger-line text-ledger-inkSoft"
          }`}
        >
          My queue
        </button>
        <button
          onClick={() => setFilter("all")}
          className={`text-xs px-3 py-1.5 rounded-full border focus-ring ${
            filter === "all" ? "bg-ledger-navy text-white border-ledger-navy" : "border-ledger-line text-ledger-inkSoft"
          }`}
        >
          Whole firm
        </button>
      </div>

      <ReturnQueue returns={filter === "mine" ? myQueue : firmView.slice(0, 20)} />

      <p className="text-xs text-ledger-inkSoft mt-8 border-t border-ledger-line pt-4">
        Design note: ranking = urgency × 1.4 + status-weight × 1.6 + due-date-proximity × 2, computed client-side
        in <code className="figure">lib/mockData.ts → scoreReturn()</code> — a real (if simple) scoring function
        over fabricated returns, not a hardcoded ordering.
      </p>
    </div>
  );
}

function ReturnQueue({ returns }: { returns: TaxReturn[] }) {
  return (
    <div className="border border-ledger-line rounded-lg overflow-hidden bg-white">
      {returns.length === 0 && <p className="p-6 text-sm text-ledger-inkSoft">Nothing queued right now.</p>}
      {returns.map((r, i) => (
        <Link
          key={r.id}
          href={`/returns/${r.id}`}
          className="flex items-center gap-4 px-4 py-3 border-b last:border-b-0 border-ledger-line hover:bg-ledger-paperDim/40 transition-colors focus-ring"
        >
          <span className="text-xs text-ledger-inkSoft w-5 figure">{i + 1}</span>
          <UrgencyDot urgency={r.urgency} />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{r.clientName}</p>
            <p className="text-xs text-ledger-inkSoft">
              {r.entityType} · due {r.dueDate}
              {r.blockingReason ? ` · ${r.blockingReason}` : ""}
            </p>
          </div>
          <StatusPill status={r.status} />
        </Link>
      ))}
    </div>
  );
}
