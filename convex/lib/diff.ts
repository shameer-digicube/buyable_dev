export type Plan = {
  name: string;
  price: string | null;
  billingPeriod: string | null;
  highlights: string[];
};

export type SnapshotContent = {
  headline: string | null;
  plans: Plan[];
  features: string[];
  announcements: string[];
};

export type ChangeKind =
  | "pricing"
  | "plan"
  | "feature"
  | "messaging"
  | "announcement";

export type Severity = "critical" | "major" | "minor";

export type DetectedChange = {
  kind: ChangeKind;
  severity: Severity;
  summary: string;
  before: string | null;
  after: string | null;
};

export function parsePrice(price: string | null): number | null {
  if (!price) return null;
  const match = price.replace(/,/g, "").match(/\d+(\.\d+)?/);
  return match ? Number(match[0]) : null;
}

export function fingerprint(content: SnapshotContent): string {
  const canonical = JSON.stringify({
    headline: content.headline,
    plans: content.plans
      .map((p) => `${p.name}|${p.price}|${p.billingPeriod}|${p.highlights.join(";")}`)
      .sort(),
    features: [...content.features].sort(),
    announcements: [...content.announcements].sort(),
  });
  let hash = 0;
  for (let i = 0; i < canonical.length; i++) {
    hash = (hash * 31 + canonical.charCodeAt(i)) | 0;
  }
  return (hash >>> 0).toString(16);
}

function priceSeverity(before: number | null, after: number | null): Severity {
  if (before === null || after === null || before === 0) return "major";
  const delta = Math.abs(after - before) / before;
  if (delta >= 0.15) return "critical";
  if (delta >= 0.05) return "major";
  return "minor";
}

export function diffSnapshots(
  previous: SnapshotContent,
  next: SnapshotContent,
): DetectedChange[] {
  const changes: DetectedChange[] = [];

  const prevPlans = new Map(previous.plans.map((p) => [p.name.toLowerCase(), p]));
  const nextPlans = new Map(next.plans.map((p) => [p.name.toLowerCase(), p]));

  for (const [key, plan] of nextPlans) {
    const before = prevPlans.get(key);
    if (!before) {
      changes.push({
        kind: "plan",
        severity: "major",
        summary: `New plan launched: ${plan.name}${plan.price ? ` at ${plan.price}` : ""}`,
        before: null,
        after: `${plan.name} — ${plan.price ?? "price not listed"}`,
      });
      continue;
    }
    if ((before.price ?? "") !== (plan.price ?? "")) {
      const from = parsePrice(before.price);
      const to = parsePrice(plan.price);
      const direction =
        from !== null && to !== null ? (to > from ? "increased" : "decreased") : "changed";
      changes.push({
        kind: "pricing",
        severity: priceSeverity(from, to),
        summary: `${plan.name} price ${direction}: ${before.price ?? "n/a"} → ${plan.price ?? "n/a"}`,
        before: before.price,
        after: plan.price,
      });
    }
    if ((before.billingPeriod ?? "") !== (plan.billingPeriod ?? "")) {
      changes.push({
        kind: "pricing",
        severity: "major",
        summary: `${plan.name} billing period changed: ${before.billingPeriod ?? "n/a"} → ${plan.billingPeriod ?? "n/a"}`,
        before: before.billingPeriod,
        after: plan.billingPeriod,
      });
    }
    for (const highlight of plan.highlights) {
      if (!before.highlights.includes(highlight)) {
        changes.push({
          kind: "feature",
          severity: "minor",
          summary: `${plan.name} now advertises "${highlight}"`,
          before: null,
          after: highlight,
        });
      }
    }
    for (const highlight of before.highlights) {
      if (!plan.highlights.includes(highlight)) {
        changes.push({
          kind: "feature",
          severity: "minor",
          summary: `${plan.name} dropped "${highlight}"`,
          before: highlight,
          after: null,
        });
      }
    }
  }

  for (const [key, plan] of prevPlans) {
    if (!nextPlans.has(key)) {
      changes.push({
        kind: "plan",
        severity: "critical",
        summary: `Plan removed: ${plan.name}`,
        before: `${plan.name} — ${plan.price ?? "price not listed"}`,
        after: null,
      });
    }
  }

  if ((previous.headline ?? "") !== (next.headline ?? "")) {
    changes.push({
      kind: "messaging",
      severity: "major",
      summary: "Homepage positioning changed",
      before: previous.headline,
      after: next.headline,
    });
  }

  for (const feature of next.features) {
    if (!previous.features.includes(feature)) {
      changes.push({
        kind: "feature",
        severity: "minor",
        summary: `New feature promoted: ${feature}`,
        before: null,
        after: feature,
      });
    }
  }
  for (const feature of previous.features) {
    if (!next.features.includes(feature)) {
      changes.push({
        kind: "feature",
        severity: "minor",
        summary: `Feature no longer promoted: ${feature}`,
        before: feature,
        after: null,
      });
    }
  }

  for (const announcement of next.announcements) {
    if (!previous.announcements.includes(announcement)) {
      changes.push({
        kind: "announcement",
        severity: "major",
        summary: `Announcement: ${announcement}`,
        before: null,
        after: announcement,
      });
    }
  }

  return changes;
}
