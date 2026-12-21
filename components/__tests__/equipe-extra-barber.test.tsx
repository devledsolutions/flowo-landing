import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PricingCard } from "@/components/pricing/pricing-card";
import { FeatureComparisonTable } from "@/components/pricing/feature-comparison-table";
import HomePricingSection from "@/components/home-pricing-section";
import { buildFaqItems } from "@/data/faq-items";
import { getPlan, PLANS, planFeatures } from "@/data/pricing-data";
import { parsePublicPlanPrices } from "@/lib/live-pricing";

const nbsp = (text: string) => text.replaceAll("\u00a0", " ");
const text = (markup: string) => nbsp(markup.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "));

const live = parsePublicPlanPrices([
  { tier: "basic", name: "Solo", monthlyCents: 9900, yearlyCents: 99000, listMonthlyCents: 9900, listYearlyCents: 99000, promotion: null },
  {
    tier: "pro", name: "Equipe", monthlyCents: 24900, yearlyCents: 249000, listMonthlyCents: 78900, listYearlyCents: 789000,
    promotion: { label: "Promoção de lançamento", placesLeft: null },
    extraProfessional: { includedProfessionals: 4, monthlyCents: 8900, yearlyCents: 89000 },
  },
])!;

describe("Equipe card", () => {
  it("shows the three included professionals and the monthly extra barber price", () => {
    const markup = text(renderToStaticMarkup(<PricingCard plan={getPlan("equipe")} cycle="monthly" />));
    expect(markup).toContain("Até 3 profissionais na agenda");
    expect(markup).toContain("Cada barbeiro a mais: R$ 99 por mês");
    expect(markup).toContain("Testar 14 dias grátis");
  });

  it("shows the yearly extra barber price on the annual cycle", () => {
    const markup = text(renderToStaticMarkup(<PricingCard plan={getPlan("equipe")} cycle="yearly" />));
    expect(markup).toContain("Cada barbeiro a mais: R$ 990 por ano");
  });

  it("follows the live extra barber price", () => {
    const equipe = live.plans.find((plan) => plan.id === "equipe")!;
    const markup = text(renderToStaticMarkup(<PricingCard plan={equipe} cycle="monthly" />));
    expect(markup).toContain("Até 4 profissionais na agenda");
    expect(markup).toContain("Cada barbeiro a mais: R$ 89 por mês");
    expect(markup).toContain("Promoção de lançamento");
  });

  it("keeps the extra barber line off the Solo card", () => {
    const markup = text(renderToStaticMarkup(<PricingCard plan={getPlan("solo")} cycle="monthly" />));
    expect(markup).not.toContain("barbeiro a mais");
    expect(planFeatures(getPlan("solo"))).toEqual(getPlan("solo").features);
  });
});

describe("other plan surfaces", () => {
  it("the home pricing shows two plans and the extra barber price", () => {
    const markup = renderToStaticMarkup(<HomePricingSection />);
    expect(markup.match(/<article/g)).toHaveLength(2);
    expect(text(markup)).toContain("Cada barbeiro a mais: R$ 99 por mês");
    expect(markup).not.toContain("Empresarial");
  });

  it("the comparison table has two plan columns and an extra barber row", () => {
    const markup = renderToStaticMarkup(<FeatureComparisonTable />);
    expect(markup).not.toContain("Empresarial");
    expect(markup.match(/<th scope="col"/g)).toHaveLength(3);
    const content = text(markup);
    expect(content).toContain("3 incluídos");
    expect(content).toContain(
      "Cada barbeiro a mais Além dos 3 do Equipe. No plano anual, R$ 990 por ano cada – Não incluído R$ 99/mês",
    );
    expect(text(renderToStaticMarkup(<FeatureComparisonTable plans={live.plans} />))).toContain("R$ 89/mês");
  });

  it("the FAQ answers the price with two plans and the extra barber", () => {
    const items = buildFaqItems(PLANS);
    const answer = nbsp(items.find((item) => item.question === "Quanto custa o Flowo?")!.answer);
    expect(answer).toContain("São dois planos: Solo por R$ 99/mês");
    expect(answer).toContain("Equipe por R$ 789/mês, com até 3 profissionais");
    expect(answer).toContain("Cada barbeiro a mais no Equipe custa R$ 99 por mês (R$ 990 no plano anual)");
    expect(JSON.stringify(items)).not.toContain("Empresarial");
    const liveAnswer = nbsp(buildFaqItems(live.plans).find((item) => item.question === "Quanto custa o Flowo?")!.answer);
    expect(liveAnswer).toContain("Equipe de R$ 789 por R$ 249/mês, com até 4 profissionais");
    expect(liveAnswer).toContain("R$ 89 por mês (R$ 890 no plano anual)");
  });
});
