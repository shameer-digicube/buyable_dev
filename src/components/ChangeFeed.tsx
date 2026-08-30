"use client";

import type { Doc, Id } from "../../convex/_generated/dataModel";

export const SEVERITY_STYLES: Record<string, string> = {
  critical: "border-rose-500/50 bg-rose-500/10 text-rose-200",
  major: "border-amber-500/50 bg-amber-500/10 text-amber-200",
  minor: "border-slate-700 bg-slate-800/60 text-slate-300",
};

export function ChangeRow({
  change,
  onAcknowledge,
}: {
  change: Doc<"changes">;
  onAcknowledge?: (changeId: Id<"changes">) => void;
}) {
  return (
    <li
      className={`rounded-xl border px-4 py-3 ${
        change.acknowledged ? "border-slate-800 bg-slate-900/40 opacity-60" : "border-slate-800 bg-slate-900/60"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full border px-2 py-0.5 text-xs uppercase tracking-wide ${
            SEVERITY_STYLES[change.severity]
          }`}
        >
          {change.severity}
        </span>
        <span className="rounded-full border border-slate-700 px-2 py-0.5 text-xs text-slate-400">
          {change.kind}
        </span>
        <span className="text-sm font-medium text-slate-200">{change.targetName}</span>
        <span className="ml-auto text-xs text-slate-500">
          {new Date(change.detectedAt).toLocaleString()}
        </span>
      </div>
      <p className="mt-2 text-sm text-slate-100">{change.summary}</p>
      {(change.before || change.after) && (
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2">
            <p className="text-xs uppercase tracking-wide text-slate-600">Before</p>
            <p className="text-sm text-rose-200/80">{change.before ?? "—"}</p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2">
            <p className="text-xs uppercase tracking-wide text-slate-600">After</p>
            <p className="text-sm text-emerald-200/80">{change.after ?? "—"}</p>
          </div>
        </div>
      )}
      {onAcknowledge && (
        <button
          onClick={() => onAcknowledge(change._id)}
          className="mt-2 text-xs text-slate-400 underline-offset-2 hover:text-cyan-300 hover:underline"
        >
          {change.acknowledged ? "Mark unread" : "Mark reviewed"}
        </button>
      )}
    </li>
  );
}

export function ChangeFeed({
  changes,
  onAcknowledge,
}: {
  changes: Doc<"changes">[] | undefined;
  onAcknowledge: (changeId: Id<"changes">) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
          Live change feed
        </h2>
        <span className="flex h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
      </div>
      {!changes && <p className="text-sm text-slate-500">Loading…</p>}
      {changes?.length === 0 && (
        <p className="rounded-xl border border-dashed border-slate-800 px-4 py-10 text-center text-sm text-slate-500">
          No changes yet. Rescan a competitor after their site moves and diffs land here instantly.
        </p>
      )}
      <ul className="flex flex-col gap-3">
        {changes?.map((change) => (
          <ChangeRow key={change._id} change={change} onAcknowledge={onAcknowledge} />
        ))}
      </ul>
    </div>
  );
}
