"use client";

import type { Doc, Id } from "../../convex/_generated/dataModel";

type TargetRow = Doc<"targets"> & { snapshotCount: number; openChanges: number };

export function TargetList({
  targets,
  selected,
  busy,
  onSelect,
  onScan,
  onRemove,
}: {
  targets: TargetRow[] | undefined;
  selected: Id<"targets"> | null;
  busy: boolean;
  onSelect: (id: Id<"targets">) => void;
  onScan: (id: Id<"targets">) => void;
  onRemove: (id: Id<"targets">) => void;
}) {
  if (!targets) {
    return <p className="px-1 text-sm text-slate-500">Loading watchlist…</p>;
  }

  if (targets.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-800 px-4 py-8 text-center text-sm text-slate-500">
        No competitors tracked yet. Add one above to capture a baseline snapshot.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {targets.map((target) => (
        <li
          key={target._id}
          className={`rounded-xl border px-4 py-3 transition ${
            selected === target._id
              ? "border-cyan-500/60 bg-cyan-500/10"
              : "border-slate-800 bg-slate-900/60 hover:border-slate-700"
          }`}
        >
          <button
            className="w-full text-left"
            onClick={() => onSelect(target._id)}
            aria-label={`Open ${target.name} timeline`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium">{target.name}</span>
              {target.openChanges > 0 && (
                <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-xs text-amber-300">
                  {target.openChanges} new
                </span>
              )}
            </div>
            <p className="truncate text-xs text-slate-500">{target.url}</p>
            <p className="mt-1 text-xs text-slate-500">
              {target.snapshotCount} snapshot{target.snapshotCount === 1 ? "" : "s"}
              {target.lastScanAt
                ? ` · scanned ${new Date(target.lastScanAt).toLocaleTimeString()}`
                : ""}
              {target.lastStatus === "error" ? " · failed" : ""}
            </p>
          </button>
          <div className="mt-2 flex gap-2">
            <button
              onClick={() => onScan(target._id)}
              disabled={busy}
              className="rounded-md border border-slate-700 px-2 py-1 text-xs text-slate-300 transition hover:border-cyan-500 hover:text-cyan-300 disabled:opacity-40"
            >
              Rescan
            </button>
            <button
              onClick={() => onRemove(target._id)}
              disabled={busy}
              className="rounded-md border border-slate-800 px-2 py-1 text-xs text-slate-500 transition hover:border-rose-500/60 hover:text-rose-300 disabled:opacity-40"
            >
              Remove
            </button>
          </div>
          {target.lastError && (
            <p className="mt-2 text-xs text-rose-300">{target.lastError}</p>
          )}
        </li>
      ))}
    </ul>
  );
}
