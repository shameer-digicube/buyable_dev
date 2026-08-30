import { ContextDev } from "@context-dot-dev/convex";
import { v } from "convex/values";

import { api, components, internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { action } from "./_generated/server";
import type { SnapshotContent } from "./lib/diff";
import { WATCH_INSTRUCTIONS, WATCH_SCHEMA, normalizeExtraction } from "./lib/extract";
import { sampleSnapshot } from "./lib/sample";

const contextDev = new ContextDev(components.contextDev);

function hasLiveKey(): boolean {
  const key = process.env.CONTEXT_DEV_API_KEY;
  return typeof key === "string" && key.startsWith("ctxt_");
}

export const scanTarget = action({
  args: { targetId: v.id("targets") },
  handler: async (ctx, args): Promise<{ source: string; changesFound: number }> => {
    const target = await ctx.runQuery(internal.internals.getTarget, {
      targetId: args.targetId,
    });
    if (!target) throw new Error("Target not found");

    const scanId: Id<"scans"> = await ctx.runMutation(internal.internals.startScan, {
      targetId: args.targetId,
    });

    let content: SnapshotContent;
    let source: "context.dev" | "sample" = "sample";
    let logoUrl: string | undefined;
    let brandColor: string | undefined;

    try {
      if (hasLiveKey()) {
        const extraction = await contextDev.extract(ctx, {
          body: {
            url: target.url,
            schema: WATCH_SCHEMA,
            instructions: WATCH_INSTRUCTIONS,
            maxPages: 5,
          },
        });
        content = normalizeExtraction(extraction);
        source = "context.dev";

        try {
          const brand = await contextDev.retrieveSimplifiedBrand(ctx, {
            params: { domain: target.domain },
          });
          const brandData = brand as {
            brand?: { logos?: Array<{ url?: string }>; colors?: Array<{ hex?: string }> };
          };
          logoUrl = brandData.brand?.logos?.[0]?.url;
          brandColor = brandData.brand?.colors?.[0]?.hex;
        } catch {
          // brand enrichment is best-effort
        }
      } else {
        content = sampleSnapshot(target.domain, target.snapshotCount);
      }
    } catch (error) {
      await ctx.runMutation(internal.internals.failScan, {
        scanId,
        targetId: args.targetId,
        message: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }

    const changesFound: number = await ctx.runMutation(internal.internals.recordSnapshot, {
      targetId: args.targetId,
      scanId,
      source,
      content,
      logoUrl,
      brandColor,
    });

    return { source, changesFound };
  },
});

export const scanAll = action({
  args: {},
  handler: async (ctx): Promise<{ scanned: number; changesFound: number }> => {
    const targets = await ctx.runQuery(internal.internals.listTargetIds, {});
    let changesFound = 0;
    for (const targetId of targets) {
      try {
        const result: { changesFound: number } = await ctx.runAction(api.watch.scanTarget, {
          targetId,
        });
        changesFound += result.changesFound;
      } catch {
        // individual target failures are recorded on the scan row
      }
    }
    return { scanned: targets.length, changesFound };
  },
});
