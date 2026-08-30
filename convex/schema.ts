import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const planValidator = v.object({
  name: v.string(),
  price: v.union(v.string(), v.null()),
  billingPeriod: v.union(v.string(), v.null()),
  highlights: v.array(v.string()),
});

export default defineSchema({
  targets: defineTable({
    name: v.string(),
    url: v.string(),
    domain: v.string(),
    logoUrl: v.optional(v.string()),
    brandColor: v.optional(v.string()),
    lastScanAt: v.optional(v.number()),
    lastStatus: v.optional(
      v.union(v.literal("ok"), v.literal("error"), v.literal("pending")),
    ),
    lastError: v.optional(v.string()),
  }).index("by_domain", ["domain"]),

  snapshots: defineTable({
    targetId: v.id("targets"),
    capturedAt: v.number(),
    source: v.union(v.literal("context.dev"), v.literal("sample")),
    headline: v.union(v.string(), v.null()),
    plans: v.array(planValidator),
    features: v.array(v.string()),
    announcements: v.array(v.string()),
    fingerprint: v.string(),
  }).index("by_target", ["targetId"]),

  changes: defineTable({
    targetId: v.id("targets"),
    targetName: v.string(),
    snapshotId: v.id("snapshots"),
    previousSnapshotId: v.optional(v.id("snapshots")),
    detectedAt: v.number(),
    kind: v.union(
      v.literal("pricing"),
      v.literal("plan"),
      v.literal("feature"),
      v.literal("messaging"),
      v.literal("announcement"),
    ),
    severity: v.union(
      v.literal("critical"),
      v.literal("major"),
      v.literal("minor"),
    ),
    summary: v.string(),
    before: v.union(v.string(), v.null()),
    after: v.union(v.string(), v.null()),
    acknowledged: v.boolean(),
  })
    .index("by_target", ["targetId"])
    .index("by_detectedAt", ["detectedAt"]),

  scans: defineTable({
    targetId: v.id("targets"),
    startedAt: v.number(),
    finishedAt: v.optional(v.number()),
    status: v.union(
      v.literal("running"),
      v.literal("succeeded"),
      v.literal("failed"),
    ),
    source: v.optional(v.union(v.literal("context.dev"), v.literal("sample"))),
    changesFound: v.optional(v.number()),
    message: v.optional(v.string()),
  })
    .index("by_startedAt", ["startedAt"])
    .index("by_target", ["targetId"]),
});
