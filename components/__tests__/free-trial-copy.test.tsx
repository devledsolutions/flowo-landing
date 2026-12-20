import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/hooks/use-website-experiment", () => ({ useWebsiteExperiment: () => null }));

import Hero from "@/components/hero";
import HomePricingSection from "@/components/home-pricing-section";
import OnboardingClose from "@/components/home/onboarding-close";
import { PricingCard } from "@/components/pricing/pricing-card";
import { PricingCTA } from "@/components/pricing/pricing-cta";
import { faqItems } from "@/data/faq-items";
import { getPlan } from "@/data/pricing-data";

const ROOT = join(__dirname, "..", "..");
const TRIAL_LABEL = "Testar 14 dias grátis";
// The old policy: a trial only for shops the team picked, or a pay-first site.
const SELECTIVE_TRIAL = /avalia[çc][aã]o assistida|clientes eleg[ií]veis|casos eleg[ií]veis|pode liberar|teste autom[aá]tico|jornada p[uú]blica [eé] paga|pago desde o in[ií]cio/i;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "__tests__" ? [] : sourceFiles(path);
    return /\.tsx?$/.test(name) ? [path] : [];
  });
}

function signupLinksLabelled(markup: string, label: string): URL[] {
  return [...markup.matchAll(/<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
    .filter((match) => match[2].replace(/<[^>]+>/g, "").includes(label))
    .map((match) => new URL(match[1].replaceAll("&amp;", "&")));
}

describe("free 14-day trial copy", () => {
  it("answers the FAQ with the signup trial terms", () => {
    const answer = faqItems.find((item) => item.question === "Tem período de teste grátis?")?.answer ?? "";
    expect(answer).toContain("14 dias grátis");
    expect(answer).toContain("Não pedimos cartão");
    expect(answer).toContain("começam quando você liga o WhatsApp");
    expect(answer).toContain("nada é cobrado no fim");
    expect(answer).toContain("um teste por barbearia");
    expect(answer).not.toMatch(SELECTIVE_TRIAL);
  });

  it("no longer says the trial is only for shops the team picks", () => {
    const offenders = ["app", "components", "data", "lib"]
      .flatMap((dir) => sourceFiles(join(ROOT, dir)))
      .map((path) => relative(ROOT, path))
      .filter((path) => SELECTIVE_TRIAL.test(readFileSync(join(ROOT, path), "utf8")));
    expect(offenders).toEqual([]);
  });

  it("sends every main trial CTA to the existing signup URL", () => {
    const surfaces = [
      renderToStaticMarkup(<HomePricingSection />),
      renderToStaticMarkup(<OnboardingClose />),
      renderToStaticMarkup(<PricingCard plan={getPlan("solo")} cycle="monthly" />),
      renderToStaticMarkup(<PricingCard plan={getPlan("equipe")} cycle="yearly" />),
      renderToStaticMarkup(<PricingCTA />),
    ];
    for (const markup of surfaces) {
      const links = signupLinksLabelled(markup, TRIAL_LABEL);
      expect(links.length).toBeGreaterThan(0);
      for (const link of links) expect(`${link.origin}${link.pathname}`).toBe("http://localhost:3000/sign-up");
    }
    expect(signupLinksLabelled(renderToStaticMarkup(<HomePricingSection />), TRIAL_LABEL)).toHaveLength(2);
  });

  it("offers the trial under the hero CTA without replacing the demo link", () => {
    const markup = renderToStaticMarkup(<Hero />);
    expect(markup).toContain('href="/demonstracao-agendamento-whatsapp"');
    const [trial] = signupLinksLabelled(markup, "teste 14 dias grátis");
    expect(trial?.pathname).toBe("/sign-up");
    expect(trial?.searchParams.get("utm_content")).toBe("hero_trial");
  });

  it("keeps the support line next to the plans", () => {
    const markup = renderToStaticMarkup(<HomePricingSection />);
    expect(markup).toContain("14 dias grátis, sem cartão");
    expect(markup).toContain("Os 14 dias começam quando você liga o WhatsApp. Nada é cobrado no fim.");
  });
});
