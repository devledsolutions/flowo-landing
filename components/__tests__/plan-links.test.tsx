import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PricingCard } from "@/components/pricing/pricing-card";
import { PlanSelector } from "@/components/marketing/growth-tools/plan-selector";
import { getPlan } from "@/data/pricing-data";
import HomePricingSection from "@/components/home-pricing-section";

function hrefs(markup: string): URL[] {
  return [...markup.matchAll(/href="([^"]+)"/g)]
    .map((match) => match[1].replaceAll("&amp;", "&"))
    .filter((href) => href.startsWith("http"))
    .map((href) => new URL(href));
}

function signupLinks(markup: string): URL[] {
  return hrefs(markup).filter((url) => url.pathname === "/sign-up");
}

describe("pricing card signup link", () => {
  it.each([
    ["solo", "monthly"],
    ["solo", "yearly"],
    ["equipe", "monthly"],
    ["equipe", "yearly"],
  ] as const)("%s/%s carries the plan and the billing cycle", (planId, cycle) => {
    const markup = renderToStaticMarkup(<PricingCard plan={getPlan(planId)} cycle={cycle} />);
    const [link] = signupLinks(markup);
    expect(link?.origin).toBe("http://localhost:3000");
    expect(link?.searchParams.get("plan")).toBe(planId);
    expect(link?.searchParams.get("cycle")).toBe(cycle);
    expect(link?.searchParams.get("utm_campaign")).toBe("pricing_page");
    expect(link?.searchParams.get("utm_content")).toBe(`pricing_card_${planId}`);
  });

  it("no card sends visitors to sales", () => {
    for (const planId of ["solo", "equipe"] as const) {
      const markup = renderToStaticMarkup(<PricingCard plan={getPlan(planId)} cycle="monthly" />);
      expect(signupLinks(markup)).toHaveLength(1);
      expect(markup).not.toContain("Falar com um especialista");
      expect(markup).not.toContain("Empresarial");
    }
  });
});

describe("plan selector", () => {
  it("asks for professionals and units, not how messages arrive", () => {
    const markup = renderToStaticMarkup(<PlanSelector />);
    expect(markup).toContain("Quantos profissionais atendem na agenda?");
    expect(markup).toContain("Quantas unidades a barbearia tem?");
    expect(markup).not.toContain("Como chegam as mensagens?");
  });

  it("never offers a sales contact instead of a plan", () => {
    const markup = renderToStaticMarkup(<PlanSelector />);
    expect(markup).not.toContain("Empresarial");
    expect(markup).not.toContain("Falar com um especialista");
  });

  it("starts signup with the recommended plan and keeps 'Ver detalhes' on /precos", () => {
    const markup = renderToStaticMarkup(<PlanSelector />);
    const [link] = signupLinks(markup);
    expect(link?.searchParams.get("plan")).toBe("equipe");
    expect(link?.searchParams.get("utm_campaign")).toBe("qual_plano");
    expect(link?.searchParams.get("utm_content")).toBe("plan_selector");
    expect(markup).toContain('href="/precos"');
    expect(markup).not.toContain("/precos?plan=");
  });
});

describe("home pricing WhatsApp question", () => {
  it("offers a WhatsApp question below the plans without replacing signup", () => {
    const markup = renderToStaticMarkup(<HomePricingSection />);
    const whatsapp = hrefs(markup).filter((url) => url.hostname === "wa.me");
    expect(whatsapp).toHaveLength(1);
    expect(whatsapp[0].pathname).toBe("/5511999999999");
    expect(whatsapp[0].searchParams.get("text")).toBe(
      "Olá! Vim pelo site da Flowo e tenho uma dúvida sobre os planos.",
    );
    expect(markup).toContain("Tire sua dúvida no WhatsApp");
    expect(signupLinks(markup).map((url) => url.searchParams.get("plan"))).toEqual(["solo", "equipe"]);
  });
});
