"use client";

import { useAction, useMutation, useQuery } from "convex/react";
import { useState } from "react";

import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { AddTargetForm } from "@/components/AddTargetForm";
import { ChangeFeed } from "@/components/ChangeFeed";
import { StatsBar } from "@/components/StatsBar";
import { TargetList } from "@/components/TargetList";
import { TargetTimeline } from "@/components/TargetTimeline";

export default function Home() {
  const targets = useQuery(api.targets.list);
  const changes = useQuery(api.changes.feed, { limit: 60 });
  const stats = useQuery(api.changes.stats);
  const scans = useQuery(api.changes.recentScans, { limit: 6 });

  const addTarget = useMutation(api.targets.add);
  const removeTarget = useMutation(api.targets.remove);
  const acknowledge = useMutation(api.changes.acknowledge);
  const scanTarget = useAction(api.watch.scanTarget);
  const scanAll = useAction(api.watch.scanAll);
  const seedDemo = useAction(api.demo.seed);

  const [selected, setSelected] = useState<Id<"targets"> | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : String(caught));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-6 py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            Watchtower<span className="text-cyan-400">.</span>
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            Realtime competitor change intelligence. Context.dev extracts structured pricing and
            positioning from any competitor site; Convex stores every snapshot and pushes diffs to
            this dashboard the moment they land.
          </p>
        </div>
        <div className="flex gap-2">
        <button
          onClick={() => run(() => seedDemo({}))}
          disabled={busy}
          className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-cyan-500 hover:text-cyan-300 disabled:opacity-40"
        >
          Load demo watchlist
        </button>
        <button
          onClick={() => run(() => scanAll({}))}
          disabled={busy || !targets?.length}
          className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {busy ? "Scanning…" : "Scan all competitors"}
        </button>
        </div>
      </header>

      {error && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      <StatsBar stats={stats} scans={scans} />

      <div className="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-[380px_1fr]">
        <section className="flex flex-col gap-4">
          <AddTargetForm
            onAdd={(name, url) => run(async () => {
              const id = await addTarget({ name, url });
              await scanTarget({ targetId: id });
            })}
            busy={busy}
          />
          <TargetList
            targets={targets}
            selected={selected}
            busy={busy}
            onSelect={setSelected}
            onScan={(targetId) => run(() => scanTarget({ targetId }))}
            onRemove={(targetId) => {
              if (selected === targetId) setSelected(null);
              return run(() => removeTarget({ targetId }));
            }}
          />
        </section>

        <section className="flex flex-col gap-6">
          {selected ? (
            <TargetTimeline targetId={selected} onClose={() => setSelected(null)} />
          ) : (
            <ChangeFeed changes={changes} onAcknowledge={(changeId) => acknowledge({ changeId })} />
          )}
        </section>
      </div>
    </main>
  );
}
