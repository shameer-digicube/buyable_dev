"use client";

import { useQuery } from "convex/react";

import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { ChangeRow } from "@/components/ChangeFeed";

export function TargetTimeline({
  targetId,
  onClose,
}: {
  targetId: Id<"targets">;
  onClose: () => void;
}) {
  const data = useQuery(api.targets.timeline, { targetId });

  if (!data) return <p className="text-sm text-slate-500">Loading timeline…</p>;

  const latest = data.snapshots[0];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">{data.target.name}</h2>
          <a
            href={data.target.url}
            target="_blank"
            rel="noreferrer"
            className="text-xs text-cyan-400 hover:underline"
          >
            {data.target.url}
          </a>
        </div>
        <button
          onClick={onClose}
          className="rounded-md border border-slate-700 px-3 py-1 text-xs text-slate-300 hover:border-cyan-500 hover:text-cyan-300"
        >
          Back to feed
        </button>
      </div>

      {latest && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
              Latest extraction
            </h3>
            <span className="text-xs text-slate-500">
              {latest.source} · {new Date(latest.capturedAt).toLocaleString()}
            </span>
          </div>
          {latest.headline && (
            <p className="mt-2 text-sm text-slate-200">&ldquo;{latest.headline}&rdquo;</p>
          )}
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {latest.plans.map((plan) => (
              <div
                key={plan.name}
                className="rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2"
              >
                <p className="text-sm font-medium text-slate-100">{plan.name}</p>
                <p className="text-lg font-semibold text-cyan-300">
                  {plan.price ?? "—"}
                  {plan.billingPeriod && (
                    <span className="text-xs text-slate-500">/{plan.billingPeriod}</span>
                  )}
                </p>
                <ul className="mt-1 space-y-0.5 text-xs text-slate-400">
                  {plan.highlights.map((highlight) => (
                    <li key={highlight}>· {highlight}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {latest.announcements.length > 0 && (
            <ul className="mt-3 space-y-1 text-xs text-amber-200">
              {latest.announcements.map((announcement) => (
                <li key={announcement}>📣 {announcement}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div>
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-400">
          Change history ({data.changes.length})
        </h3>
        <ul className="flex flex-col gap-3">
          {data.changes.map((change) => (
            <ChangeRow key={change._id} change={change} />
          ))}
        </ul>
      </div>
    </div>
  );
}
