"use client";

type Stats = {
  targets: number;
  snapshots: number;
  totalChanges: number;
  critical: number;
  unacknowledged: number;
  liveSource: boolean;
};

type Scan = {
  _id: string;
  startedAt: number;
  status: "running" | "succeeded" | "failed";
  changesFound?: number;
  message?: string;
};

const CARDS: Array<{ key: keyof Stats; label: string; accent?: string }> = [
  { key: "targets", label: "Competitors tracked" },
  { key: "snapshots", label: "Snapshots captured" },
  { key: "totalChanges", label: "Changes detected" },
  { key: "critical", label: "Critical", accent: "text-rose-300" },
  { key: "unacknowledged", label: "Needs review", accent: "text-amber-300" },
];

export function StatsBar({
  stats,
  scans,
}: {
  stats: Stats | undefined;
  scans: Scan[] | undefined;
}) {
  const lastScan = scans?.[0];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {CARDS.map((card) => (
        <div
          key={card.key}
          className="rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3"
        >
          <p className="text-xs uppercase tracking-wide text-slate-500">{card.label}</p>
          <p className={`mt-1 text-2xl font-semibold ${card.accent ?? "text-slate-100"}`}>
            {stats ? stats[card.key] : "—"}
          </p>
        </div>
      ))}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3">
        <p className="text-xs uppercase tracking-wide text-slate-500">Extraction source</p>
        <p className="mt-1 text-sm font-medium text-slate-200">
          {stats?.liveSource ? "Context.dev live" : "Sample timeline"}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {lastScan
            ? `Last run ${new Date(lastScan.startedAt).toLocaleTimeString()} · ${lastScan.status}`
            : "No scans yet"}
        </p>
      </div>
    </div>
  );
}
