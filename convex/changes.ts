import { v } from "convex/values";

import { mutation, query } from "./_generated/server";

export const feed = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("changes")
      .withIndex("by_detectedAt")
      .order("desc")
      .take(args.limit ?? 50);
  },
});

export const stats = query({
  args: {},
  handler: async (ctx) => {
    const changes = await ctx.db.query("changes").collect();
    const targets = await ctx.db.query("targets").collect();
    const snapshots = await ctx.db.query("snapshots").collect();
    return {
      targets: targets.length,
      snapshots: snapshots.length,
      totalChanges: changes.length,
      critical: changes.filter((change) => change.severity === "critical").length,
      unacknowledged: changes.filter((change) => !change.acknowledged).length,
      liveSource: snapshots.some((snapshot) => snapshot.source === "context.dev"),
    };
  },
});

export const acknowledge = mutation({
  args: { changeId: v.id("changes") },
  handler: async (ctx, args) => {
    const change = await ctx.db.get(args.changeId);
    if (!change) return;
    await ctx.db.patch(args.changeId, { acknowledged: !change.acknowledged });
  },
});

export const recentScans = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("scans")
      .withIndex("by_startedAt")
      .order("desc")
      .take(args.limit ?? 10);
  },
});
