import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EQUIPE_EXTRA_PROFESSIONAL, PLANS, findPlan } from "@/data/pricing-data";

vi.mock("@/lib/server-environment", () => ({
  resolveConvexUrl: vi.fn(() => "https://example-123.convex.cloud"),
}));

import { resolveConvexUrl } from "@/lib/server-environment";
import {
  LIVE_PRICING_REVALIDATE_SECONDS,
  getLivePricing,
  parsePublicPlanPrices,
} from "@/lib/live-pricing";

const noPromotion = [
  { tier: "basic", name: "Solo", monthlyCents: 37900, yearlyCents: 379000, listMonthlyCents: 37900, listYearlyCents: 379000, promotion: null },
  { tier: "pro", name: "Equipe", monthlyCents: 78900, yearlyCents: 789000, listMonthlyCents: 78900, listYearlyCents: 789000, promotion: null },
];

const productionDecember = [
  {
    tier: "basic", name: "Solo", monthlyCents: 9900, yearlyCents: 99000, listMonthlyCents: 9900, listYearlyCents: 99000,
    promotion: { label: "Solo mensal", placesLeft: null },
  },
  {
    tier: "pro", name: "Equipe", monthlyCents: 54900, yearlyCents: 549000, listMonthlyCents: 78900, listYearlyCents: 789000,
    promotion: { label: "Promoção de lançamento", placesLeft: null },
  },
];

const soloPromotion = [
  {
    ...noPromotion[0],
    monthlyCents: 19700,
    yearlyCents: 197000,
    promotion: { label: "Promoção de lançamento", placesLeft: 12 },
  },
  noPromotion[1],
];

function respondWith(value: unknown, init: { ok?: boolean; status?: string } = {}) {
  return vi.fn(async () => ({
    ok: init.ok ?? true,
    json: async () => ({ status: init.status ?? "success", value }),
  }));
}

describe("parsePublicPlanPrices", () => {
  it("uses the live catalogue over the monthly fallback when the launch ends", () => {
    const result = parsePublicPlanPrices(noPromotion);
    expect(result?.announcement).toEqual({ soloMonthly: 379, equipePromotion: null });
    for (const id of ["solo", "equipe"] as const) {
      const live = findPlan(result!.plans, id);
      const base = id === "solo" ? {monthly: 379, annualTotal: 3790, annualPerMonth: 316} : findPlan(PLANS, id);
      expect(live.monthly).toBe(base.monthly);
      expect(live.annualTotal).toBe(base.annualTotal);
      expect(live.annualPerMonth).toBe(base.annualPerMonth);
      expect(live.promotion).toBeUndefined();
    }
  });

  it("merges the promotion and keeps features and copy from static data", () => {
    const result = parsePublicPlanPrices(soloPromotion)!;
    const solo = findPlan(result.plans, "solo");
    expect(solo.monthly).toBe(197);
    expect(solo.annualTotal).toBe(1970);
    expect(solo.annualPerMonth).toBe(164);
    expect(solo.promotion).toEqual({
      label: "Promoção de lançamento",
      placesLeft: 12,
      list: { monthly: 379, annualTotal: 3790, annualPerMonth: 316 },
    });
    expect(solo.features).toEqual(findPlan(PLANS, "solo").features);
    expect(findPlan(result.plans, "equipe").promotion).toBeUndefined();
    expect(result.plans.map((plan) => plan.id)).toEqual(["solo", "equipe"]);
    expect(result.announcement).toEqual({ soloMonthly: 197, equipePromotion: null });
  });

  it("keeps the places count null when the API sends none", () => {
    const withoutPlaces = [
      { ...soloPromotion[0], promotion: { label: "Lançamento", placesLeft: null } },
      soloPromotion[1],
    ];
    expect(findPlan(parsePublicPlanPrices(withoutPlaces)!.plans, "solo").promotion?.placesLeft).toBeNull();
  });

  it("reads the December catalogue: Solo R$ 99 with a ten-payment annual, Equipe on promotion", () => {
    const result = parsePublicPlanPrices(productionDecember)!;
    const solo = findPlan(result.plans, "solo");
    expect([solo.monthly, solo.annualTotal, solo.annualPerMonth]).toEqual([99, 990, 83]);
    expect(solo.promotion).toBeUndefined();
    const equipe = findPlan(result.plans, "equipe");
    expect([equipe.monthly, equipe.annualTotal]).toEqual([549, 5490]);
    expect(result.announcement).toEqual({
      soloMonthly: 99,
      equipePromotion: { monthly: 549, label: "Promoção de lançamento" },
    });
  });

  it("reads the Equipe extra barber price when the app sends it", () => {
    const withExtra = [
      productionDecember[0],
      {
        ...productionDecember[1],
        extraProfessional: { includedProfessionals: 4, monthlyCents: 8900, yearlyCents: 89000 },
      },
    ];
    const result = parsePublicPlanPrices(withExtra)!;
    expect(findPlan(result.plans, "equipe").extraProfessional).toEqual({ included: 4, monthly: 89, annualTotal: 890 });
    expect(findPlan(result.plans, "solo").extraProfessional).toBeUndefined();
    expect(result.announcement?.soloMonthly).toBe(99);
  });

  it("keeps the static extra barber price when the field is absent", () => {
    const result = parsePublicPlanPrices(productionDecember)!;
    expect(findPlan(result.plans, "equipe").extraProfessional).toEqual(EQUIPE_EXTRA_PROFESSIONAL);
    expect(EQUIPE_EXTRA_PROFESSIONAL).toEqual({ included: 3, monthly: 99, annualTotal: 990 });
  });

  it.each([
    ["not an object", 9900],
    ["null", null],
    ["string price", { includedProfessionals: 3, monthlyCents: "9900", yearlyCents: 99000 }],
    ["fractional reais", { includedProfessionals: 3, monthlyCents: 9950, yearlyCents: 99000 }],
    ["zero price", { includedProfessionals: 3, monthlyCents: 0, yearlyCents: 99000 }],
    ["negative annual price", { includedProfessionals: 3, monthlyCents: 9900, yearlyCents: -99000 }],
    ["missing annual price", { includedProfessionals: 3, monthlyCents: 9900 }],
    ["zero included", { includedProfessionals: 0, monthlyCents: 9900, yearlyCents: 99000 }],
    ["fractional included", { includedProfessionals: 2.5, monthlyCents: 9900, yearlyCents: 99000 }],
  ])("ignores a malformed extra barber price (%s) and keeps the rest live", (_name, extraProfessional) => {
    const result = parsePublicPlanPrices([productionDecember[0], { ...productionDecember[1], extraProfessional }]);
    expect(result).not.toBeNull();
    const equipe = findPlan(result!.plans, "equipe");
    expect(equipe.monthly).toBe(549);
    expect(equipe.extraProfessional).toEqual(EQUIPE_EXTRA_PROFESSIONAL);
  });

  it("does not give Solo an extra barber price even if the app sends one", () => {
    const soloWithExtra = [
      { ...productionDecember[0], extraProfessional: { includedProfessionals: 1, monthlyCents: 9900, yearlyCents: 99000 } },
      productionDecember[1],
    ];
    expect(findPlan(parsePublicPlanPrices(soloWithExtra)!.plans, "solo").extraProfessional).toBeUndefined();
  });

  it("ignores a promotion that is not cheaper than the catalogue", () => {
    const flat = [{ ...noPromotion[0], promotion: { label: "Lançamento", placesLeft: null } }, noPromotion[1]];
    const result = parsePublicPlanPrices(flat)!;
    expect(findPlan(result.plans, "solo").promotion).toBeUndefined();
    expect(result.announcement).toEqual({ soloMonthly: 379, equipePromotion: null });
  });

  it.each([
    ["not an array", { tier: "basic" }],
    ["missing tier", [noPromotion[0]]],
    ["duplicate tier", [noPromotion[0], noPromotion[0]]],
    ["unknown tier", [noPromotion[0], { ...noPromotion[1], tier: "enterprise" }]],
    ["string price", [{ ...noPromotion[0], monthlyCents: "19700" }, noPromotion[1]]],
    ["fractional reais", [{ ...noPromotion[0], monthlyCents: 19750 }, noPromotion[1]]],
    ["negative price", [{ ...noPromotion[0], monthlyCents: -100 }, noPromotion[1]]],
    ["empty label", [{ ...soloPromotion[0], promotion: { label: " ", placesLeft: 1 } }, noPromotion[1]]],
    ["negative places", [{ ...soloPromotion[0], promotion: { label: "X", placesLeft: -1 } }, noPromotion[1]]],
    ["null entry", [null, noPromotion[1]]],
  ])("rejects %s", (_name, payload) => {
    expect(parsePublicPlanPrices(payload)).toBeNull();
  });
});

describe("getLivePricing", () => {
  beforeEach(() => {
    vi.mocked(resolveConvexUrl).mockReturnValue("https://example-123.convex.cloud");
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("calls the public query with a 60 second revalidate", async () => {
    const fetchMock = respondWith(soloPromotion);
    vi.stubGlobal("fetch", fetchMock);
    const result = await getLivePricing();
    expect(findPlan(result.plans, "solo").monthly).toBe(197);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit & { next?: { revalidate: number } }];
    expect(url).toBe("https://example-123.convex.cloud/api/query");
    expect(JSON.parse(String(init.body))).toEqual({
      path: "subscriptions/planPromotions:getPublicPlanPrices",
      args: {},
      format: "json",
    });
    expect(init.next?.revalidate).toBe(60);
    expect(LIVE_PRICING_REVALIDATE_SECONDS).toBe(60);
  });

  it("falls back to static prices when the function is not deployed", async () => {
    vi.stubGlobal("fetch", respondWith("Could not find public function", { status: "error" }));
    const result = await getLivePricing();
    expect(result.plans).toBe(PLANS);
    expect(result.announcement).toBeNull();
  });

  it("falls back when the request fails or returns a bad status", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("network"); }));
    expect((await getLivePricing()).plans).toBe(PLANS);
    vi.stubGlobal("fetch", respondWith(soloPromotion, { ok: false }));
    expect((await getLivePricing()).plans).toBe(PLANS);
  });

  it("falls back when the response is malformed", async () => {
    vi.stubGlobal("fetch", respondWith([{ tier: "basic", monthlyCents: "x" }]));
    expect((await getLivePricing()).plans).toBe(PLANS);
  });

  it("falls back without calling the network when no Convex URL is configured", async () => {
    vi.mocked(resolveConvexUrl).mockReturnValue(undefined);
    const fetchMock = respondWith(soloPromotion);
    vi.stubGlobal("fetch", fetchMock);
    expect((await getLivePricing()).plans).toBe(PLANS);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
