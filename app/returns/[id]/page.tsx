"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useSession } from "@/components/SessionProvider";
import {
  getReturnById,
  HERO_RETURN_ID,
  NEW_CLIENT_RETURN_ID,
  heroDocuments,
  heroFields,
  heroInsights,
  heroThreads,
  heroMessages,
  heroTasks,
  getDocumentById,
} from "@/lib/mockData";
import { Breadcrumbs, DataStateTag, StatusPill, ConfidenceBar, fieldInteractionClasses, UrgencyDot } from "@/components/ui";
import { ReturnField, AIInsight } from "@/lib/types";

const STAFF_ROLES = ["preparer", "reviewer", "admin", "seasonal_staff"];
type Tab = "overview" | "traceability" | "collaboration" | "ai";

export default function ReturnWorkspace() {
  const { id } = useParams<{ id: string }>();
  const { activeRole, user } = useSession();
  const [tab, setTab] = useState<Tab>("overview");
  const [selectedField, setSelectedField] = useState<ReturnField | null>(null);

  const isStaff = activeRole ? STAFF_ROLES.includes(activeRole) : false;
  const ret = getReturnById(id);

  if (!ret) return <div className="p-10 text-sm text-ledger-inkSoft">Return not found.</div>;

  const isHero = id === HERO_RETURN_ID;
  const isDetailed = isHero; // only the seeded example return has full mock depth

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="mb-4">
        <Breadcrumbs
          items={
            isStaff
              ? [{ label: "Dashboard", href: "/dashboard" }, { label: "All returns", href: "/returns" }, { label: ret.clientName }]
              : [{ label: "My return" }]
          }
        />
      </div>

      <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ledger-navy">
            {ret.clientName} — {ret.taxYear} {ret.entityType}
          </h1>
          <div className="flex items-center gap-3 mt-2">
            <StatusPill status={ret.status} audience={isStaff ? "staff" : "client"} />
            {isStaff && <UrgencyDot urgency={ret.urgency} />}
            {isStaff && <span className="text-xs text-ledger-inkSoft">Preparer: {ret.assignedPreparer}</span>}
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-ledger-inkSoft">Progress</p>
          <div className="w-40 h-2 rounded-full bg-ledger-paperDim overflow-hidden mt-1">
            <div className="h-full bg-verified" style={{ width: `${ret.progressPct}%` }} />
          </div>
          <p className="text-xs figure text-ledger-inkSoft mt-1">{ret.progressPct}%</p>
        </div>
      </div>

      {ret.blockingReason && (
        <div className="mb-6 p-3 rounded-lg border border-stamp/30 bg-stamp-soft/40 text-sm flex items-center gap-2">
          <span className="text-stamp">●</span>
          <span>
            <strong>Blocked:</strong> {ret.blockingReason}
          </span>
        </div>
      )}

      {!isDetailed ? (
        <div className="p-6 border border-ledger-line rounded-lg bg-white text-sm text-ledger-inkSoft">
          This is one of {`>200`} generated sample returns used to demonstrate scale, search, and dashboard ranking.
          Full traceability, collaboration, and AI-review detail is seeded on the walkthrough example —{" "}
          <Link href={`/returns/${HERO_RETURN_ID}`} className="text-ledger-navy underline">
            open Dana Kim's return
          </Link>{" "}
          to see it.
        </div>
      ) : (
        <>
          <div className="flex gap-1 border-b border-ledger-line mb-6">
            {(
              [
                ["overview", "Overview"],
                ["traceability", "Traceability"],
                ["collaboration", "Collaboration"],
                ["ai", "AI Review"],
              ] as [Tab, string][]
            ).map(([t, label]) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-2 text-sm border-b-2 -mb-px transition-colors focus-ring ${
                  tab === t ? "border-stamp text-ledger-ink font-medium" : "border-transparent text-ledger-inkSoft hover:text-ledger-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "overview" && <OverviewTab isStaff={isStaff} onInspect={setSelectedField} />}
          {tab === "traceability" && <TraceabilityTab selectedField={selectedField} setSelectedField={setSelectedField} />}
          {tab === "collaboration" && <CollaborationTab isStaff={isStaff} />}
          {tab === "ai" && <AITab isStaff={isStaff} />}
        </>
      )}
    </div>
  );
}

// ---------------- Overview / Challenge 08 (clickable vs editable) ----------------
function OverviewTab({ isStaff, onInspect }: { isStaff: boolean; onInspect: (f: ReturnField) => void }) {
  const fields: ReturnField[] = heroFields;
  return (
    <div>
      <p className="text-xs text-ledger-inkSoft mb-4 max-w-2xl">
        Every value below uses the same four-state system: <DataStateTag state="ai_generated" />{" "}
        <DataStateTag state="needs_review" /> <DataStateTag state="verified" /> <DataStateTag state="editable" />{" "}
        <DataStateTag state="locked" /> — dotted border = click to inspect, solid border = edit directly, no
        border = statutory and locked.
      </p>
      <div className="grid gap-2">
        {fields.map((f) => (
          <button
            key={f.id}
            onClick={() => onInspect(f)}
            className={`text-left px-4 py-3 rounded-lg flex items-center justify-between gap-4 transition-colors focus-ring ${fieldInteractionClasses(
              f.dataState
            )}`}
          >
            <div>
              <p className="text-sm font-medium">{f.label}</p>
              <p className="text-xs text-ledger-inkSoft mt-0.5">
                {f.sourceRegionLabel && !isStaff ? "" : f.sourceDocumentId ? `from a source document` : ""}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {f.confidence && isStaff && <ConfidenceBar value={f.confidence} />}
              <span className="figure text-sm font-medium">{f.value}</span>
              <DataStateTag state={f.dataState} />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------------- Traceability / Challenge 01 & 04 ----------------
function TraceabilityTab({
  selectedField,
  setSelectedField,
}: {
  selectedField: ReturnField | null;
  setSelectedField: (f: ReturnField | null) => void;
}) {
  const fields: ReturnField[] = heroFields;
  const active = selectedField || fields.find((f) => f.sourceDocumentId) || fields[0];
  const doc = active.sourceDocumentId ? getDocumentById(active.sourceDocumentId) : undefined;
  const region = doc?.regions.find((r) => r.label === active.sourceRegionLabel);

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div>
        <p className="text-xs uppercase tracking-wide text-ledger-inkSoft mb-2">Return field</p>
        <div className="space-y-1.5">
          {fields.map((f) => (
            <button
              key={f.id}
              onClick={() => setSelectedField(f)}
              className={`w-full text-left px-3 py-2.5 rounded-lg border text-sm flex justify-between items-center transition-colors focus-ring ${
                active.id === f.id ? "border-stamp bg-stamp-soft/30" : "border-ledger-line bg-white hover:border-ledger-inkSoft/50"
              }`}
            >
              <span>{f.label}</span>
              <span className="figure text-xs">{f.value}</span>
            </button>
          ))}
        </div>

        {active.transformations && (
          <div className="mt-5">
            <p className="text-xs uppercase tracking-wide text-ledger-inkSoft mb-2">How we got this value</p>
            <ol className="space-y-2">
              {active.transformations.map((t, i) => (
                <li key={i} className="text-sm flex gap-2">
                  <span className="figure text-ledger-inkSoft">{i + 1}.</span>
                  <span>
                    <strong>{t.step}:</strong> {t.detail}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>

      <div>
        <p className="text-xs uppercase tracking-wide text-ledger-inkSoft mb-2">Source document</p>
        {doc ? (
          <div className="border border-ledger-line rounded-lg bg-white p-4">
            <div className="flex items-center justify-between mb-3">
              <Link href={`/returns/${HERO_RETURN_ID}/documents/${doc.id}`} className="text-sm font-medium text-ledger-navy hover:underline">
                {doc.name} →
              </Link>
              <span className="text-xs text-ledger-inkSoft">page {region?.page ?? 1}</span>
            </div>
            <div className="relative aspect-[8.5/11] bg-ledger-paperDim/40 rounded border border-ledger-line overflow-hidden bg-ledger-rule">
              {region && (
                <div
                  className="absolute border-2 border-stamp bg-stamp/10 rounded-sm"
                  style={{
                    left: `${region.boundingBox.x}%`,
                    top: `${region.boundingBox.y}%`,
                    width: `${region.boundingBox.w}%`,
                    height: `${region.boundingBox.h}%`,
                  }}
                  title={region.rawText}
                />
              )}
              <div className="absolute bottom-2 left-2 right-2 text-[11px] figure bg-white/90 rounded px-2 py-1 border border-ledger-line">
                {region?.rawText}
              </div>
            </div>
            <p className="text-xs text-ledger-inkSoft mt-2">
              Highlighted region: <strong>{region?.label}</strong>
            </p>
          </div>
        ) : (
          <p className="text-sm text-ledger-inkSoft">This field has no linked source document (statutory value).</p>
        )}
      </div>
    </div>
  );
}

// ---------------- Collaboration / Challenge 02 ----------------
function CollaborationTab({ isStaff }: { isStaff: boolean }) {
  const visibleThreads = heroThreads;
  return (
    <div className="grid md:grid-cols-[280px_1fr] gap-6">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-wide text-ledger-inkSoft mb-1">Threads</p>
        {visibleThreads.map((t) => {
          const msgs = heroMessages.filter((m) => m.threadId === t.id && (isStaff || m.visibility === "client_visible"));
          if (msgs.length === 0 && !isStaff) return null;
          return (
            <div key={t.id} className="p-3 rounded-lg border border-ledger-line bg-white text-sm">
              <p className="font-medium leading-snug">{t.subject}</p>
              <div className="flex items-center justify-between mt-1.5">
                <span className="text-[11px] text-ledger-inkSoft">
                  Owner: {t.owner === "Priya Singh" && !isStaff ? "Your preparer" : t.owner}
                </span>
                <span
                  className={`text-[10px] uppercase px-1.5 py-0.5 rounded ${
                    t.status === "resolved" ? "bg-verified-soft text-verified" : "bg-pending-soft text-pending"
                  }`}
                >
                  {t.status.replace(/_/g, " ")}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="space-y-4">
        {heroMessages
          .filter((m) => isStaff || m.visibility === "client_visible")
          .map((m) => (
            <div key={m.id} className={`p-3 rounded-lg border ${m.visibility === "internal" ? "border-pending/30 bg-pending-soft/20" : "border-ledger-line bg-white"}`}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium">{m.authorName}</span>
                <div className="flex items-center gap-2">
                  {m.visibility === "internal" && (
                    <span className="text-[10px] uppercase tracking-wide text-pending font-medium">Internal note</span>
                  )}
                  <span className="text-[11px] text-ledger-inkSoft figure">{new Date(m.timestamp).toLocaleDateString()}</span>
                </div>
              </div>
              <p className="text-sm">{m.body}</p>
              {m.linkedDocumentId && (
                <Link href={`/returns/${HERO_RETURN_ID}/documents/${m.linkedDocumentId}`} className="text-xs text-ledger-navy underline mt-1.5 inline-block">
                  View linked document →
                </Link>
              )}
            </div>
          ))}

        <div className="pt-2 border-t border-ledger-line">
          <p className="text-xs uppercase tracking-wide text-ledger-inkSoft mb-2">Open tasks &amp; who owns them</p>
          <div className="space-y-1.5">
            {heroTasks.map((t) => (
              <div key={t.id} className="flex items-center justify-between text-sm px-3 py-2 rounded border border-ledger-line bg-white">
                <span className="flex items-center gap-2">
                  <UrgencyDot urgency={t.urgency} /> {t.title}
                </span>
                <span className="text-xs text-ledger-inkSoft">
                  {t.status === "done" ? "Done" : `Waiting on ${isStaff ? t.ownerName : t.owner === "client" ? "you" : t.ownerName}`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------- AI Review / Challenge 10 ----------------
function AITab({ isStaff }: { isStaff: boolean }) {
  const [insights, setInsights] = useState<AIInsight[]>(heroInsights);

  const act = (id: string, status: AIInsight["status"]) => {
    setInsights((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
  };

  return (
    <div className="space-y-4 max-w-3xl">
      <p className="text-xs text-ledger-inkSoft">
        Each AI output shows what it did, why, its evidence, and a clear next action — never just a bare number.
      </p>
      {insights.map((ins) => (
        <div key={ins.id} className="p-4 rounded-lg border border-ledger-line bg-white">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="flex items-center gap-2">
              <span
                className={`text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded ${
                  ins.kind === "warning" ? "bg-stamp-soft text-stamp" : "bg-pending-soft text-pending"
                }`}
              >
                {ins.kind.replace("_", " ")}
              </span>
              <p className="text-sm font-medium">{ins.summary}</p>
            </div>
            <ConfidenceBar value={ins.confidence} />
          </div>
          <p className="text-sm text-ledger-inkSoft mb-2">{ins.reasoning}</p>
          <ul className="text-xs text-ledger-inkSoft list-disc list-inside mb-3">
            {ins.evidence.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
          <div className="flex items-center justify-between">
            <p className="text-xs">
              <strong>Suggested action:</strong> {ins.suggestedAction}
            </p>
            {ins.status === "unreviewed" ? (
              <div className="flex gap-2 shrink-0">
                <button onClick={() => act(ins.id, "accepted")} className="text-xs px-2.5 py-1 rounded bg-verified text-white focus-ring">
                  Accept
                </button>
                <button onClick={() => act(ins.id, "corrected")} className="text-xs px-2.5 py-1 rounded border border-ledger-navy text-ledger-navy focus-ring">
                  Correct
                </button>
                <button onClick={() => act(ins.id, "dismissed")} className="text-xs px-2.5 py-1 rounded text-ledger-inkSoft focus-ring">
                  Dismiss
                </button>
              </div>
            ) : (
              <span className="text-xs font-medium text-verified capitalize">{ins.status}</span>
            )}
          </div>
        </div>
      ))}

      <LiveAIExplain />
    </div>
  );
}

// Real full-stack call: Next.js -> Flask (backend/) -> Anthropic API (if a key
// is configured) -> back to the browser. Falls back to a local canned message
// if the backend isn't running, so the frontend never breaks on its own.
function LiveAIExplain() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ source: string; reasoning: string; suggested_action: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  const ask = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${backendUrl}/api/ai/explain-field`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: "Schedule C, Line 27a - Home office supplies",
          value: "$318.44",
          confidence: 0.61,
          rawSourceText: "Subtotal: 318.44 (scanned receipt, fold over leading digit)",
        }),
      });
      if (!res.ok) throw new Error(`Backend responded ${res.status}`);
      setResult(await res.json());
    } catch (e: any) {
      setError("Backend not reachable — start it with `cd backend && python app.py` to see a live call.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 rounded-lg border border-dashed border-ledger-navy/40 bg-white">
      <p className="text-xs uppercase tracking-wide text-ledger-inkSoft mb-2">Live full-stack demo</p>
      <p className="text-xs text-ledger-inkSoft mb-3">
        Everything above is frontend-only mock data. This button instead calls the real Flask backend in{" "}
        <code className="figure">/backend</code>, which calls Claude directly if <code className="figure">ANTHROPIC_API_KEY</code> is
        set (and falls back gracefully if not).
      </p>
      <button onClick={ask} disabled={loading} className="text-xs px-3 py-1.5 rounded bg-ledger-navy text-white disabled:opacity-50 focus-ring">
        {loading ? "Asking…" : "Ask the real backend to explain this field"}
      </button>
      {error && <p className="text-xs text-stamp mt-2">{error}</p>}
      {result && (
        <div className="mt-3 text-sm space-y-1">
          <p className="text-[11px] text-ledger-inkSoft">{result.source}</p>
          <p>{result.reasoning}</p>
          <p className="text-xs">
            <strong>Suggested action:</strong> {result.suggested_action}
          </p>
        </div>
      )}
    </div>
  );
}
