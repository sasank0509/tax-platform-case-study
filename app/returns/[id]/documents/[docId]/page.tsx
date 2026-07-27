"use client";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { getDocumentById, HERO_RETURN_ID, heroFields, heroTasks, heroMessages } from "@/lib/mockData";
import { Breadcrumbs } from "@/components/ui";

export default function DocumentPage() {
  const { id, docId } = useParams<{ id: string; docId: string }>();
  const doc = getDocumentById(docId);

  if (!doc) return <div className="p-10 text-sm text-ledger-inkSoft">Document not found.</div>;

  const linkedField = heroFields.find((f) => f.sourceDocumentId === doc.id);
  const linkedTask = heroTasks.find((t) => t.linkedDocumentId === doc.id);
  const linkedMessage = heroMessages.find((m) => m.linkedDocumentId === doc.id);

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="mb-6">
        <Breadcrumbs
          items={[
            { label: "All returns", href: "/returns" },
            { label: "Dana Kim", href: `/returns/${id}` },
            { label: "Traceability", href: `/returns/${id}` },
            { label: doc.name },
          ]}
        />
      </div>

      <div className="grid md:grid-cols-[1fr_280px] gap-6">
        <div>
          <h1 className="font-display text-xl font-semibold mb-4">{doc.name}</h1>
          <div className="space-y-4">
            {Array.from({ length: doc.pages }).map((_, pageIdx) => {
              const page = pageIdx + 1;
              const regions = doc.regions.filter((r) => r.page === page);
              return (
                <div key={page} className="relative aspect-[8.5/11] bg-ledger-rule bg-ledger-paperDim/30 border border-ledger-line rounded">
                  <span className="absolute top-2 right-2 text-[10px] text-ledger-inkSoft figure">page {page}</span>
                  {regions.map((r, i) => (
                    <div
                      key={i}
                      className="absolute border-2 border-stamp bg-stamp/10 rounded-sm"
                      style={{
                        left: `${r.boundingBox.x}%`,
                        top: `${r.boundingBox.y}%`,
                        width: `${r.boundingBox.w}%`,
                        height: `${r.boundingBox.h}%`,
                      }}
                      title={r.rawText}
                    />
                  ))}
                </div>
              );
            })}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="p-3 rounded-lg border border-ledger-line bg-white">
            <p className="text-xs uppercase tracking-wide text-ledger-inkSoft mb-2">Connected to</p>
            <div className="space-y-2 text-sm">
              {linkedField && (
                <Link href={`/returns/${id}`} className="block text-ledger-navy hover:underline">
                  ↳ Return field: {linkedField.label}
                </Link>
              )}
              {linkedTask && (
                <Link href={`/returns/${id}`} className="block text-ledger-navy hover:underline">
                  ↳ Task: {linkedTask.title}
                </Link>
              )}
              {linkedMessage && (
                <Link href={`/returns/${id}`} className="block text-ledger-navy hover:underline">
                  ↳ Message thread about this document
                </Link>
              )}
              {!linkedField && !linkedTask && !linkedMessage && (
                <p className="text-ledger-inkSoft text-xs">No linked objects for this document yet.</p>
              )}
            </div>
          </div>
          <Link href={`/returns/${id}`} className="block text-sm text-center py-2 rounded border border-ledger-line hover:bg-ledger-paperDim/40">
            ← Back to return
          </Link>
        </aside>
      </div>
    </div>
  );
}
