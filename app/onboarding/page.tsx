"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { newClientTasks, NEW_CLIENT_RETURN_ID } from "@/lib/mockData";
import { UrgencyDot } from "@/components/ui";

export default function OnboardingPage() {
  const router = useRouter();
  const [done, setDone] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => setDone((d) => ({ ...d, [id]: !d[id] }));
  const completedCount = Object.values(done).filter(Boolean).length;
  const nextTask = newClientTasks.find((t) => !done[t.id]);

  return (
    <div className="max-w-2xl mx-auto px-6 py-14">
      <p className="text-xs uppercase tracking-widest text-ledger-inkSoft mb-3">Welcome, Theo</p>
      <h1 className="font-display text-3xl font-semibold text-ledger-navy mb-3 leading-tight">
        Let's get your 2025 return started.
      </h1>
      <p className="text-ledger-inkSoft mb-8">
        Three things, in order. Nothing else on this platform matters until these are done — everything else stays
        out of the way until then.
      </p>

      {nextTask ? (
        <div className="mb-8 p-4 rounded-lg border-2 border-stamp/40 bg-stamp-soft/40">
          <p className="text-xs uppercase tracking-wide text-stamp font-medium mb-1">Do this next</p>
          <p className="font-medium text-ledger-ink">{nextTask.title}</p>
        </div>
      ) : (
        <div className="mb-8 p-4 rounded-lg border-2 border-verified/40 bg-verified-soft/40">
          <p className="font-medium text-verified">All set for now — Priya will follow up once she reviews these.</p>
        </div>
      )}

      <ol className="space-y-3">
        {newClientTasks.map((t, i) => (
          <li
            key={t.id}
            className={`flex items-start gap-3 p-4 rounded-lg border transition-colors ${
              done[t.id] ? "border-ledger-line bg-ledger-paperDim/40 opacity-60" : "border-ledger-line bg-white"
            }`}
          >
            <button
              onClick={() => toggle(t.id)}
              className={`mt-0.5 w-6 h-6 shrink-0 rounded-full border-2 flex items-center justify-center text-xs focus-ring ${
                done[t.id] ? "bg-verified border-verified text-white" : "border-ledger-inkSoft/40 text-transparent"
              }`}
              aria-label={`Mark step ${i + 1} done`}
            >
              ✓
            </button>
            <div className="flex-1">
              <p className={`text-sm font-medium ${done[t.id] ? "line-through" : ""}`}>
                {i + 1}. {t.title}
              </p>
            </div>
            <UrgencyDot urgency={t.urgency} />
          </li>
        ))}
      </ol>

      <div className="mt-10 flex items-center justify-between text-sm text-ledger-inkSoft">
        <span>
          {completedCount} of {newClientTasks.length} complete
        </span>
        {completedCount === newClientTasks.length && (
          <button
            onClick={() => router.push(`/returns/${NEW_CLIENT_RETURN_ID}`)}
            className="px-4 py-2 rounded bg-ledger-navy text-white text-sm hover:opacity-90 focus-ring"
          >
            Go to my return →
          </button>
        )}
      </div>

      <p className="text-xs text-ledger-inkSoft mt-12 border-t border-ledger-line pt-4">
        Design note: after onboarding, this checklist disappears entirely and Theo lands on the same return
        workspace every other client uses — the simplified first-run view is temporary scaffolding, not a
        permanent second product.
      </p>
    </div>
  );
}
