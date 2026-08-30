import type { SnapshotContent } from "./diff";

/**
 * Synthetic competitor timelines used when no CONTEXT_DEV_API_KEY is configured,
 * so the product is demoable offline. Each scan advances one step in the timeline.
 */
const TIMELINES: Record<string, SnapshotContent[]> = {
  default: [
    {
      headline: "The fastest way to ship your product",
      plans: [
        { name: "Starter", price: "$0", billingPeriod: "month", highlights: ["1 project"] },
        { name: "Pro", price: "$29", billingPeriod: "month", highlights: ["Unlimited projects", "Email support"] },
        { name: "Enterprise", price: "Contact us", billingPeriod: null, highlights: ["SSO", "SLA"] },
      ],
      features: ["Realtime sync", "Team workspaces", "REST API"],
      announcements: [],
    },
    {
      headline: "The fastest way to ship your product",
      plans: [
        { name: "Starter", price: "$0", billingPeriod: "month", highlights: ["1 project"] },
        { name: "Pro", price: "$39", billingPeriod: "month", highlights: ["Unlimited projects", "Email support", "AI assistant"] },
        { name: "Enterprise", price: "Contact us", billingPeriod: null, highlights: ["SSO", "SLA"] },
      ],
      features: ["Realtime sync", "Team workspaces", "REST API", "AI assistant"],
      announcements: ["Launch week: AI assistant is now generally available"],
    },
    {
      headline: "AI-native infrastructure for modern teams",
      plans: [
        { name: "Starter", price: "$0", billingPeriod: "month", highlights: ["1 project"] },
        { name: "Pro", price: "$39", billingPeriod: "month", highlights: ["Unlimited projects", "Email support", "AI assistant"] },
        { name: "Scale", price: "$199", billingPeriod: "month", highlights: ["Priority support", "Audit logs"] },
        { name: "Enterprise", price: "Contact us", billingPeriod: null, highlights: ["SSO", "SLA", "Dedicated CSM"] },
      ],
      features: ["Realtime sync", "Team workspaces", "REST API", "AI assistant", "Audit logs"],
      announcements: [
        "Launch week: AI assistant is now generally available",
        "Series B raised to expand the platform team",
      ],
    },
  ],
};

export function sampleSnapshot(domain: string, step: number): SnapshotContent {
  const timeline = TIMELINES[domain] ?? TIMELINES.default;
  const content = timeline[Math.min(step, timeline.length - 1)];
  return JSON.parse(JSON.stringify(content)) as SnapshotContent;
}

export function sampleTimelineLength(domain: string): number {
  return (TIMELINES[domain] ?? TIMELINES.default).length;
}
