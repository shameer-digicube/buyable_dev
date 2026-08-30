"use client";

import { useState } from "react";

export function AddTargetForm({
  onAdd,
  busy,
}: {
  onAdd: (name: string, url: string) => void;
  busy: boolean;
}) {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");

  return (
    <form
      className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!url.trim()) return;
        onAdd(name, url);
        setName("");
        setUrl("");
      }}
    >
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
        Track a competitor
      </h2>
      <div className="mt-3 flex flex-col gap-2">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Name (optional)"
          className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-cyan-500"
        />
        <input
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="https://competitor.com/pricing"
          className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-cyan-500"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg border border-cyan-500/50 bg-cyan-500/10 px-3 py-2 text-sm font-medium text-cyan-300 transition hover:bg-cyan-500/20 disabled:opacity-40"
        >
          Add &amp; capture baseline
        </button>
      </div>
    </form>
  );
}
