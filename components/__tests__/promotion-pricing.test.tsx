import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PricingCard } from "@/components/pricing/pricing-card";
import { PromotionAnnouncementBar } from "@/components/pricing/promotion-announcement-bar";
import { FeatureComparisonTable } from "@/components/pricing/feature-comparison-table";
import HomePricingSection from "@/components/home-pricing-section";
import { getPlan, PLANS, type Plan } from "@/data/pricing-data";
import { parsePublicPlanPrices } from "@/lib/live-pricing";
import { buildFaqItems } from "@/data/faq-items";
import { buildCompetitorComparisons } from "@/data/competitor-comparisons";

const live = parsePublicPlanPrices([
  { tier: "basic", name: "Solo", monthlyCents: 19700, yearlyCents: 197000, listMonthlyCents: 37900, listYearlyCents: 379000, promotion: { label: "Promoção de lançamento", placesLeft: 7 } },
  { tier: "pro", name: "Equipe", monthlyCents: 78900, yearlyCents: 789000, listMonthlyCents: 78900, listYearlyCents: 789000, promotion: null },
])!;
const plans: readonly Plan[] = live.plans;
const solo = plans.find((plan) => plan.id === "solo")!;
const nbsp = (text: string) => text.replaceAll(" ", " ");

describe("pricing card with a promotion", () => {
  it("crosses out the catalogue price with an accessible reading", () => {
    const markup = nbsp(renderToStaticMarkup(<PricingCard plan={solo} cycle="monthly" />));
    expect(markup).toMatch(/De <s>R\$ 379<\/s>.*preço normal R\$ 379/);
    expect(markup).toContain("Promoção de lançamento");
    expect(markup).toContain("preço promocional");
    expect(markup).toContain(">197<");
    expect(markup).not.toContain(">379<");
  });

  it("uses the per month annual equivalents on the yearly cycle", () => {
    const markup = nbsp(renderToStaticMarkup(<PricingCard plan={solo} cycle="yearly" />));
    expect(markup).toContain("De <s>R$ 316</s>");
    expect(markup).toContain(">164<");
    expect(markup).toContain("R$ 1.970 faturados uma vez ao ano");
  });

  it("looks exactly like today without a promotion", () => {
    const markup = renderToStaticMarkup(<PricingCard plan={getPlan("solo")} cycle="monthly" />);
    expect(markup).not.toMatch(/<s[ >]/);
    expect(markup).not.toContain("preço normal");
    expect(markup).toContain(">99<");
    const annual = nbsp(renderToStaticMarkup(<PricingCard plan={getPlan("solo")} cycle="yearly" />));
    expect(annual).toContain("R$ 990");
    expect(annual).toContain("2 meses grátis");
    expect(annual).not.toContain("O mensal custa menos");
  });

  it("does not strike the plan that has no promotion", () => {
    const equipe = plans.find((plan) => plan.id === "equipe")!;
    expect(renderToStaticMarkup(<PricingCard plan={equipe} cycle="monthly" />)).not.toMatch(/<s[ >]/);
  });
});

describe("other price surfaces", () => {
  it("home pricing section strikes only the promoted plan", () => {
    const markup = nbsp(renderToStaticMarkup(<HomePricingSection plans={plans} />));
    expect(markup.match(/preço normal R\$ 379/g)).toHaveLength(1);
    expect(markup).toContain("Promoção de lançamento");
    expect(nbsp(renderToStaticMarkup(<HomePricingSection />))).not.toContain("preço normal");
  });

  it("comparison table header shows both prices", () => {
    const markup = nbsp(renderToStaticMarkup(<FeatureComparisonTable plans={plans} />));
    expect(markup).toContain("preço normal R$ 379");
    expect(markup).toContain("R$ 197/mês");
  });

  it("FAQ and competitor text say what the customer pays now", () => {
    const answer = nbsp(buildFaqItems(plans).find((item) => item.question === "Quanto custa o Flowo?")!.answer);
    expect(answer).toContain("Solo de R$ 379 por R$ 197/mês");
    expect(answer).toContain("Equipe por R$ 789/mês");
    const staticAnswer = nbsp(buildFaqItems(PLANS).find((item) => item.question === "Quanto custa o Flowo?")!.answer);
    expect(staticAnswer).toContain("Solo por R$ 99/mês");
    const comparison = buildCompetitorComparisons(plans)[0];
    expect(nbsp(JSON.stringify(comparison))).toContain("R$ 197/mês (preço normal R$ 379)");
  });
});

describe("announcement bar", () => {
  const text = (markup: string) => nbsp(markup.replace(/<[^>]+>/g, ""));
  const december = { soloMonthly: 99, equipePromotion: { monthly: 549, label: "Promoção de lançamento" } };

  it("shows the Solo price and the trial, and opens the trial sign-up", () => {
    const markup = renderToStaticMarkup(<PromotionAnnouncementBar announcement={december} />);
    const href = new URL(markup.match(/href="([^"]+)"/)![1].replaceAll("&amp;", "&"));
    expect(href.pathname).toBe("/sign-up");
    expect(href.searchParams.get("utm_campaign")).toBe("announcement_bar");
    expect(href.searchParams.get("utm_content")).toBe("solo_price_trial");
    expect(href.searchParams.has("plan")).toBe(false);
    expect(text(markup)).toContain("Solo a R$ 99 por mês. Teste 14 dias grátis →");
    expect(text(markup)).toContain(
      "Solo a R$ 99 por mês e Equipe a R$ 549 na promoção de lançamento. Teste 14 dias grátis, sem cartão →",
    );
  });

  it("drops the Equipe clause when Equipe has no promotion", () => {
    const markup = renderToStaticMarkup(<PromotionAnnouncementBar announcement={{ ...december, equipePromotion: null }} />);
    expect(text(markup)).toContain("Solo a R$ 99 por mês. Teste 14 dias grátis, sem cartão →");
    expect(text(markup)).not.toContain("Equipe");
  });
});
