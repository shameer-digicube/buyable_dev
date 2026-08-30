import { v } from "convex/values";

import { internalMutation, internalQuery } from "./_generated/server";
import { planValidator } from "./schema";
import { diffSnapshots, fingerprint } from "./lib/diff";

const contentValidator = v.object({
  headline: v.union(v.string(), v.null()),
  plans: v.array(planValidator),
  features: v.array(v.string()),
  announcements: v.array(v.string()),
});

export const getTarget = internalQuery({
  args: { targetId: v.id("targets") },
  handler: async (ctx, args) => {
    const target = await ctx.db.get(args.targetId);
    if (!target) return null;
    const snapshots = await ctx.db
      .query("snapshots")
      .withIndex("by_target", (q) => q.eq("targetId", args.targetId))
      .collect();
    return { ...target, snapshotCount: snapshots.length };
  },
});

export const listTargetIds = internalQuery({
  args: {},
  handler: async (ctx) => {
    const targets = await ctx.db.query("targets").collect();
    return targets.map((target) => target._id);
  },
});

export const startScan = internalMutation({
  args: { targetId: v.id("targets") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.targetId, { lastStatus: "pending", lastError: undefined });
    return await ctx.db.insert("scans", {
      targetId: args.targetId,
      startedAt: Date.now(),
      status: "running",
    });
  },
});

export const failScan = internalMutation({
  args: {
    scanId: v.id("scans"),
    targetId: v.id("targets"),
    message: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.scanId, {
      status: "failed",
      finishedAt: Date.now(),
      message: args.message,
    });
    await ctx.db.patch(args.targetId, {
      lastStatus: "error",
      lastError: args.message,
      lastScanAt: Date.now(),
    });
  },
});

export const recordSnapshot = internalMutation({
  args: {
    targetId: v.id("targets"),
    scanId: v.id("scans"),
    source: v.union(v.literal("context.dev"), v.literal("sample")),
    content: contentValidator,
    logoUrl: v.optional(v.string()),
    brandColor: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const target = await ctx.db.get(args.targetId);
    if (!target) throw new Error("Target not found");

    const previous = await ctx.db
      .query("snapshots")
      .withIndex("by_target", (q) => q.eq("targetId", args.targetId))
      .order("desc")
      .first();

    const now = Date.now();
    const snapshotId = await ctx.db.insert("snapshots", {
      targetId: args.targetId,
      capturedAt: now,
      source: args.source,
      headline: args.content.headline,
      plans: args.content.plans,
      features: args.content.features,
      announcements: args.content.announcements,
      fingerprint: fingerprint(args.content),
    });

    const detected = previous ? diffSnapshots(previous, args.content) : [];
    for (const change of detected) {
      await ctx.db.insert("changes", {
        targetId: args.targetId,
        targetName: target.name,
        snapshotId,
        previousSnapshotId: previous?._id,
        detectedAt: now,
        kind: change.kind,
        severity: change.severity,
        summary: change.summary,
        before: change.before,
        after: change.after,
        acknowledged: false,
      });
    }

    await ctx.db.patch(args.scanId, {
      status: "succeeded",
      finishedAt: Date.now(),
      source: args.source,
      changesFound: detected.length,
      message: previous ? undefined : "Baseline snapshot captured",
    });

    await ctx.db.patch(args.targetId, {
      lastScanAt: now,
      lastStatus: "ok",
      lastError: undefined,
      ...(args.logoUrl ? { logoUrl: args.logoUrl } : {}),
      ...(args.brandColor ? { brandColor: args.brandColor } : {}),
    });

    return detected.length;
  },
});
