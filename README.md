# Watchtower

Realtime competitor change intelligence. Point Watchtower at a competitor's pricing page and it
captures a structured snapshot of their plans, prices, features and announcements, then diffs every
later capture and streams the changes to a live dashboard.

Built at the Collabute × TheBlock hackathon (Dubai, 30 Aug) on Devin, Convex and Context.dev.

## The problem

Product, pricing and GTM teams find out about a competitor's price hike or repackaging weeks late,
from a screenshot in Slack. Manual scraping breaks on JS-heavy marketing sites, and raw HTML diffs
are pure noise — they flag a changed tracking pixel as loudly as a 35% price increase.

Watchtower diffs *meaning*, not markup: the Context.dev Extract API returns a typed pricing object
for each site, so the diff engine compares `Pro: $29/month` to `Pro: $39/month` and grades severity.

## Stack

| Layer | What it does |
| --- | --- |
| **Context.dev** | `POST /web/extract` with a JSON Schema turns any competitor site into typed plans/features/announcements; brand lookup adds logo and colour. Called through the official `@context-dot-dev/convex` component. |
| **Convex** | Schema, queries, mutations and actions in `convex/`. Snapshots, diffs and scan runs live in Convex tables; the dashboard subscribes with `useQuery`, so detected changes appear without a refresh. |
| **Devin** | Wrote the Convex schema and functions, the semantic diff engine, the Context.dev integration and the entire dashboard UI, and verified the flow end to end. |

## How it works

1. `targets.add` registers a competitor URL.
2. `watch.scanTarget` (a Convex action) calls Context.dev Extract with `WATCH_SCHEMA` and normalises
   the payload (`convex/lib/extract.ts`).
3. `internals.recordSnapshot` stores the snapshot and runs `diffSnapshots` (`convex/lib/diff.ts`),
   which emits typed changes — `pricing`, `plan`, `feature`, `messaging`, `announcement` — each
   graded `critical` / `major` / `minor` (a price move ≥15% is critical, a removed plan is critical).
4. Convex pushes new rows into the dashboard's live change feed instantly.

## Run it

```bash
npm install
npx convex dev            # or: CONVEX_AGENT_MODE=anonymous npx convex dev  (no Convex account)
npx convex env set CONTEXT_DEV_API_KEY ctxt_secret_...
npm run dev               # http://localhost:3000
```

Without a `ctxt_` key the scanner falls back to a deterministic sample timeline
(`convex/lib/sample.ts`) so the product is demoable offline; the dashboard shows which source each
snapshot came from. Set a real key and every scan hits Context.dev instead — no other change.

Click **Load demo watchlist** to seed three competitors with two generations of history.

## Layout

```
convex/
  schema.ts        targets · snapshots · changes · scans
  targets.ts       watchlist queries + mutations
  changes.ts       live feed, stats, acknowledge
  watch.ts         actions: scanTarget / scanAll (Context.dev)
  internals.ts     snapshot recording + diff persistence
  lib/diff.ts      semantic diff + severity grading
  lib/extract.ts   Context.dev JSON Schema + normalisation
  lib/sample.ts    offline demo timeline
src/               Next.js App Router dashboard
```
