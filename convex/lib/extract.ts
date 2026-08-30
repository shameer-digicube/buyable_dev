import type { Plan, SnapshotContent } from "./diff";

/** JSON Schema handed to the Context.dev Extract API. */
export const WATCH_SCHEMA = {
  type: "object",
  properties: {
    headline: {
      type: "string",
      description: "The main positioning headline shown on the homepage or pricing page.",
    },
    plans: {
      type: "array",
      description: "Every pricing plan listed on the site.",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          price: {
            type: "string",
            description: "Price exactly as displayed, e.g. '$29' or 'Contact us'.",
          },
          billing_period: {
            type: "string",
            description: "Billing period such as 'month', 'year', or 'seat/month'.",
          },
          highlights: {
            type: "array",
            items: { type: "string" },
            description: "Bullet points advertised for this plan.",
          },
        },
        required: ["name"],
        additionalProperties: false,
      },
    },
    features: {
      type: "array",
      items: { type: "string" },
      description: "Top product capabilities promoted on the site.",
    },
    announcements: {
      type: "array",
      items: { type: "string" },
      description: "Recent launches, funding news, or banner announcements.",
    },
  },
  required: ["headline", "plans", "features", "announcements"],
  additionalProperties: false,
} as const;

export const WATCH_INSTRUCTIONS =
  "Prioritise the pricing page, product page and homepage. Capture prices exactly as shown, " +
  "including currency symbols, and list every plan tier. Only report announcements that appear on the site.";

type Unknown = Record<string, unknown>;

function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map(asString).filter((entry): entry is string => entry !== null);
}

function normalizePlan(value: unknown): Plan | null {
  if (typeof value !== "object" || value === null) return null;
  const raw = value as Unknown;
  const name = asString(raw.name);
  if (!name) return null;
  return {
    name,
    price: asString(raw.price),
    billingPeriod: asString(raw.billing_period) ?? asString(raw.billingPeriod),
    highlights: asStringArray(raw.highlights),
  };
}

/** Normalises a Context.dev `/web/extract` payload into our snapshot shape. */
export function normalizeExtraction(payload: unknown): SnapshotContent {
  const root = (typeof payload === "object" && payload !== null ? payload : {}) as Unknown;
  const data = (typeof root.data === "object" && root.data !== null ? root.data : root) as Unknown;

  const plans = Array.isArray(data.plans)
    ? data.plans.map(normalizePlan).filter((plan): plan is Plan => plan !== null)
    : [];

  return {
    headline: asString(data.headline),
    plans,
    features: asStringArray(data.features),
    announcements: asStringArray(data.announcements),
  };
}
