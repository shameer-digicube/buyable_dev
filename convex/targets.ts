import { v } from "convex/values";

import { mutation, query } from "./_generated/server";

function toDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0];
  }
}

function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export const list = query({
  args: {},
  handler: async (ctx) => {
    const targets = await ctx.db.query("targets").collect();
    return Promise.all(
      targets.map(async (target) => {
        const snapshots = await ctx.db
          .query("snapshots")
          .withIndex("by_target", (q) => q.eq("targetId", target._id))
          .collect();
        const changes = await ctx.db
          .query("changes")
          .withIndex("by_target", (q) => q.eq("targetId", target._id))
          .collect();
        return {
          ...target,
          snapshotCount: snapshots.length,
          openChanges: changes.filter((change) => !change.acknowledged).length,
        };
      }),
    );
  },
});

export const add = mutation({
  args: { name: v.optional(v.string()), url: v.string() },
  handler: async (ctx, args) => {
    const url = normalizeUrl(args.url);
    const domain = toDomain(url);
    const existing = await ctx.db
      .query("targets")
      .withIndex("by_domain", (q) => q.eq("domain", domain))
      .first();
    if (existing) return existing._id;

    return await ctx.db.insert("targets", {
      name: args.name?.trim() || domain,
      url,
      domain,
      lastStatus: "pending",
    });
  },
});

export const remove = mutation({
  args: { targetId: v.id("targets") },
  handler: async (ctx, args) => {
    for (const table of ["snapshots", "changes", "scans"] as const) {
      const rows = await ctx.db
        .query(table)
        .withIndex("by_target", (q) => q.eq("targetId", args.targetId))
        .collect();
      await Promise.all(rows.map((row) => ctx.db.delete(row._id)));
    }
    await ctx.db.delete(args.targetId);
  },
});

export const timeline = query({
  args: { targetId: v.id("targets") },
  handler: async (ctx, args) => {
    const target = await ctx.db.get(args.targetId);
    if (!target) return null;
    const snapshots = await ctx.db
      .query("snapshots")
      .withIndex("by_target", (q) => q.eq("targetId", args.targetId))
      .order("desc")
      .take(20);
    const changes = await ctx.db
      .query("changes")
      .withIndex("by_target", (q) => q.eq("targetId", args.targetId))
      .order("desc")
      .take(50);
    return { target, snapshots, changes };
  },
});
