import { api, internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { action, internalMutation } from "./_generated/server";

const DEMO_TARGETS = [
  { name: "Northwind Analytics", url: "https://northwind-analytics.example.com/pricing" },
  { name: "Orbit CRM", url: "https://orbit-crm.example.com/pricing" },
  { name: "Lumen Docs", url: "https://lumen-docs.example.com/pricing" },
];

export const reset = internalMutation({
  args: {},
  handler: async (ctx) => {
    for (const table of ["changes", "snapshots", "scans", "targets"] as const) {
      const rows = await ctx.db.query(table).collect();
      await Promise.all(rows.map((row) => ctx.db.delete(row._id)));
    }
  },
});

/** Wipes the workspace and rebuilds a two-generation competitor history for demos. */
export const seed = action({
  args: {},
  handler: async (ctx): Promise<{ targets: number }> => {
    await ctx.runMutation(internal.demo.reset, {});

    for (const target of DEMO_TARGETS) {
      const targetId: Id<"targets"> = await ctx.runMutation(api.targets.add, target);
      await ctx.runAction(api.watch.scanTarget, { targetId });
      await ctx.runAction(api.watch.scanTarget, { targetId });
    }

    return { targets: DEMO_TARGETS.length };
  },
});
