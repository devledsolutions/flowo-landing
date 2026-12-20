import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import FAQ from "@/components/faq";
import { PricingSection } from "@/components/pricing/pricing-section";
import { FeatureComparisonTable } from "@/components/pricing/feature-comparison-table";
import { FeaturedResource } from "@/components/pricing/featured-resource";
import { PricingCTA } from "@/components/pricing/pricing-cta";
import { OptionalCapabilities } from "@/components/pricing/optional-capabilities";
import {
  featuredResources,
  findPlan,
  formatBRL,
  hasPublishedPrice,
  PRICING,
  type Plan,
  type PublishedPricePlan,
} from "@/data/pricing-data";
import { getLivePlans } from "@/lib/live-pricing";
import type { Metadata } from "next";
import { absoluteUrl, buildMetadata } from "@/lib/seo";

function metaPrice(plan: PublishedPricePlan): string {
  return plan.promotion
    ? `de ${formatBRL(plan.promotion.list.monthly)} por ${formatBRL(plan.monthly)}`
    : formatBRL(plan.monthly);
}

export async function generateMetadata(): Promise<Metadata> {
  const plans = await getLivePlans();
  const solo = findPlan(plans, "solo");
  const equipe = findPlan(plans, "equipe");
  return buildMetadata({
    title: "Planos e Preços para Barbearias",
    description: `Planos para barbearias: Solo ${metaPrice(solo)}/mês, Equipe ${metaPrice(equipe)}/mês e Empresarial sob consulta. Teste 14 dias grátis, sem cartão. A Flowo atende no WhatsApp e marca na agenda. Sem fidelidade.`,
    path: "/precos",
  });
}

function buildPricingJsonLd(plans: readonly Plan[]) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Flowo",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: "pt-BR",
    offers: plans.filter(hasPublishedPrice).map((plan) => ({
      "@type": "Offer",
      name: `Plano ${plan.name}`,
      price: String(plan.monthly),
      priceCurrency: PRICING.currency,
      priceValidUntil: PRICING.priceValidUntil,
      availability: "https://schema.org/InStock",
      url: absoluteUrl("/precos"),
    })),
  };
}

export default async function PricingPage() {
  const plans = await getLivePlans();
  const pricingJsonLd = buildPricingJsonLd(plans);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingJsonLd) }}
      />
      <Navbar />
      <main id="main-content" className="pt-24">
        <section className="section-normal">
          <div className="container-page">
            <PricingSection showHeader showTrustSignals plans={plans} />
          </div>
        </section>

        <section className="section-tight">
          <div className="container-page">
            <FeatureComparisonTable plans={plans} />
          </div>
        </section>

        <OptionalCapabilities />

        <section aria-labelledby="recursos-title" className="section-normal border-t border-line bg-surface">
          <div className="container-page">
            <div className="mx-auto max-w-2xl text-center">
              <h2 id="recursos-title" className="text-h2 font-semibold text-ink-strong">
                O que a Flowo faz pela sua barbearia
              </h2>
              <p className="mt-3 text-lead text-muted-ink">
                A assinatura cobre atendimento, agenda e o dia a dia. O que é opcional mostra a
                própria condição.
              </p>
            </div>
            <div className="mx-auto mt-10 grid max-w-5xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredResources.map((resource) => (
                <FeaturedResource key={resource.title} {...resource} />
              ))}
            </div>
          </div>
        </section>

        <FAQ />

        <PricingCTA />
      </main>
      <Footer />
    </>
  );
}
