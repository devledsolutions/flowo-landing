import {
  PLANS,
  type ExtraProfessionalPrice,
  type Plan,
  type PublishedPricePlan,
} from "@/data/pricing-data";
import { resolveConvexUrl } from "@/lib/server-environment";

/**
 * Live Solo/Equipe prices from the app backend. Only prices, the promotion and
 * the Equipe extra barber price come from the API; features and copy stay in
 * data/pricing-data.ts, which is also the fallback whenever the call fails or
 * returns an unexpected shape. The extra barber price is optional: when it is
 * absent or malformed, the static price applies and the rest still goes live.
 */

export const LIVE_PRICING_REVALIDATE_SECONDS = 60;
const REQUEST_TIMEOUT_MS = 3000;
const QUERY_PATH = "subscriptions/planPromotions:getPublicPlanPrices";
const MAX_LABEL_LENGTH = 60;
const TIER_TO_PLAN = { basic: "solo", pro: "equipe" } as const;

export interface PricingAnnouncement {
  /** Solo monthly price in reais, as the checkout charges it today. */
  soloMonthly: number;
  /** Equipe price and promotion label, only while Equipe costs less than its list price. */
  equipePromotion: { monthly: number; label: string } | null;
}

export interface LivePricing {
  plans: readonly Plan[];
  announcement: PricingAnnouncement | null;
}

interface ParsedTier {
  plan: "solo" | "equipe";
  monthly: number;
  annualTotal: number;
  listMonthly: number;
  listAnnualTotal: number;
  promotion: { label: string; placesLeft: number | null } | null;
  extraProfessional: ExtraProfessionalPrice | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function wholeReaisFromCents(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isSafeInteger(value)) return null;
  if (value <= 0 || value % 100 !== 0) return null;
  return value / 100;
}

function parseExtraProfessional(raw: unknown): ExtraProfessionalPrice | null {
  if (!isRecord(raw)) return null;
  const included = raw.includedProfessionals;
  if (typeof included !== "number" || !Number.isSafeInteger(included) || included <= 0) return null;
  const monthly = wholeReaisFromCents(raw.monthlyCents);
  const annualTotal = wholeReaisFromCents(raw.yearlyCents);
  if (monthly === null || annualTotal === null) return null;
  return { included, monthly, annualTotal };
}

function parseTier(raw: unknown): ParsedTier | null {
  if (!isRecord(raw)) return null;
  const plan = raw.tier === "basic" || raw.tier === "pro" ? TIER_TO_PLAN[raw.tier] : null;
  if (!plan) return null;
  const monthly = wholeReaisFromCents(raw.monthlyCents);
  const annualTotal = wholeReaisFromCents(raw.yearlyCents);
  const listMonthly = wholeReaisFromCents(raw.listMonthlyCents);
  const listAnnualTotal = wholeReaisFromCents(raw.listYearlyCents);
  if (monthly === null || annualTotal === null || listMonthly === null || listAnnualTotal === null) {
    return null;
  }

  let promotion: ParsedTier["promotion"] = null;
  if (raw.promotion !== null && raw.promotion !== undefined) {
    if (!isRecord(raw.promotion)) return null;
    const label = typeof raw.promotion.label === "string" ? raw.promotion.label.trim() : "";
    const placesLeft = raw.promotion.placesLeft;
    const placesValid =
      placesLeft === null ||
      placesLeft === undefined ||
      (typeof placesLeft === "number" && Number.isSafeInteger(placesLeft) && placesLeft >= 0);
    if (!label || label.length > MAX_LABEL_LENGTH || !placesValid) return null;
    promotion = { label, placesLeft: typeof placesLeft === "number" ? placesLeft : null };
  }
  const extraProfessional = plan === "equipe" ? parseExtraProfessional(raw.extraProfessional) : null;
  return { plan, monthly, annualTotal, listMonthly, listAnnualTotal, promotion, extraProfessional };
}

function mergePlan(base: PublishedPricePlan, tier: ParsedTier): PublishedPricePlan {
  const merged: PublishedPricePlan = {
    ...base,
    monthly: tier.monthly,
    annualTotal: tier.annualTotal,
    annualPerMonth: Math.round(tier.annualTotal / 12),
  };
  if (base.extraProfessional && tier.extraProfessional) {
    merged.extraProfessional = tier.extraProfessional;
  }
  const discounted = tier.promotion !== null && tier.monthly < tier.listMonthly;
  if (tier.promotion && discounted) {
    merged.promotion = {
      label: tier.promotion.label,
      placesLeft: tier.promotion.placesLeft,
      list: {
        monthly: tier.listMonthly,
        annualTotal: tier.listAnnualTotal,
        annualPerMonth: Math.round(tier.listAnnualTotal / 12),
      },
    };
  }
  return merged;
}

function buildAnnouncement(plans: readonly Plan[]): PricingAnnouncement | null {
  const solo = plans.find((plan) => plan.id === "solo");
  if (!solo) return null;
  const equipe = plans.find((plan) => plan.id === "equipe");
  return {
    soloMonthly: solo.monthly,
    equipePromotion: equipe?.promotion ? { monthly: equipe.monthly, label: equipe.promotion.label } : null,
  };
}

/** Validates the API response. Returns null for anything unexpected. */
export function parsePublicPlanPrices(raw: unknown): LivePricing | null {
  if (!Array.isArray(raw)) return null;
  const tiers = raw.map(parseTier);
  if (tiers.some((tier) => tier === null)) return null;
  const parsed = tiers as ParsedTier[];
  const solo = parsed.filter((tier) => tier.plan === "solo");
  const equipe = parsed.filter((tier) => tier.plan === "equipe");
  if (solo.length !== 1 || equipe.length !== 1) return null;

  const plans = PLANS.map((plan) => mergePlan(plan, plan.id === "solo" ? solo[0] : equipe[0]));
  return { plans, announcement: buildAnnouncement(plans) };
}

export function staticPricing(): LivePricing {
  return { plans: PLANS, announcement: null };
}

/** Live prices with static fallback. Never throws. */
export async function getLivePricing(): Promise<LivePricing> {
  try {
    const convexUrl = resolveConvexUrl();
    if (!convexUrl) return staticPricing();
    const response = await fetch(`${convexUrl}/api/query`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: QUERY_PATH, args: {}, format: "json" }),
      next: { revalidate: LIVE_PRICING_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) return staticPricing();
    const body: unknown = await response.json();
    if (!isRecord(body) || body.status !== "success") return staticPricing();
    return parsePublicPlanPrices(body.value) ?? staticPricing();
  } catch {
    return staticPricing();
  }
}

export async function getLivePlans(): Promise<readonly Plan[]> {
  return (await getLivePricing()).plans;
}
