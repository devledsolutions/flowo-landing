import { hasPublishedPrice, PLANS, PRICING, type Plan } from "@/data/pricing-data";
import { buildFaqItems, buildHomeFaqItems } from "@/data/faq-items";
import { LEGAL_ENTITY } from "@/lib/legal-identity";
import {
  OFFICIAL_SOCIAL_PROFILES,
  SITE_URL,
  absoluteUrl,
} from "@/lib/seo";
import { WHATSAPP_NUMBER_E164 } from "@/components/cta-links";

/**
 * JSON-LD for the home page. Rules:
 * - Prices come ONLY from data/pricing-data.ts, or from the live plans merged by
 *   lib/live-pricing.ts (the price a new customer pays now).
 * - No aggregateRating anywhere (we have no verified review corpus).
 * - ONE Organization node for the whole page (layout.tsx must not add another).
 * - FAQ is generated from the exact home-page subset so visible copy and schema never drift.
 */
export default function SchemaMarkup({ plans = PLANS }: { plans?: readonly Plan[] }) {
  const homeFaqItems = buildHomeFaqItems(buildFaqItems(plans));
  const offers = plans.filter(hasPublishedPrice).map((plan) => ({
    "@type": "Offer",
    name: `Plano ${plan.name}`,
    price: String(plan.monthly),
    priceCurrency: PRICING.currency,
    priceValidUntil: PRICING.priceValidUntil,
    availability: "https://schema.org/InStock",
    url: absoluteUrl("/precos"),
  }));

  const softwareApplicationSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Flowo",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    offers,
    description:
      "Sistema de agendamento para barbearias: a IA atende no WhatsApp, agenda e confirma clientes. Lembretes, comandas e pagamentos integrados opcionais no pós-atendimento.",
    featureList: [
      "Agendamento pelo WhatsApp com IA",
      "Lembretes e confirmação automática",
      "Gestão de múltiplos barbeiros",
      "Calendários externos nos planos Equipe e Empresarial",
      "Histórico de clientes",
      "Comandas com registro da forma de recebimento",
      "Relatórios de faturamento",
    ],
    inLanguage: "pt-BR",
    author: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Flowo",
      url: SITE_URL,
    },
  };

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "Flowo",
    legalName: LEGAL_ENTITY.name,
    alternateName: "Flowo para Barbearias",
    taxID: LEGAL_ENTITY.taxId,
    url: SITE_URL,
    logo: absoluteUrl("/flowo-logo.svg"),
    sameAs: [...OFFICIAL_SOCIAL_PROFILES],
    knowsAbout: [
      "sistema para barbearia",
      "software de gestão para barbearias",
      "agendamento de barbearia pelo WhatsApp",
      "agenda por profissional",
      "comandas e recebimentos pós-atendimento",
    ],
    description:
      "Software de agendamento para barbearias via WhatsApp com inteligência artificial",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Rua Carlos Augusto Cornelsen, 203, Loja 01",
      addressLocality: "Curitiba",
      addressRegion: "PR",
      postalCode: "80520-560",
      addressCountry: "BR",
    },
    areaServed: {
      "@type": "Country",
      name: "Brasil",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "Sales",
        telephone: WHATSAPP_NUMBER_E164,
        availableLanguage: ["Portuguese"],
        areaServed: "BR",
      },
      {
        "@type": "ContactPoint",
        contactType: "Customer Support",
        email: LEGAL_ENTITY.supportEmail,
        availableLanguage: ["Portuguese"],
        areaServed: "BR",
      },
    ],
  };

  const webSiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Flowo",
    alternateName: "flowo.com.br",
    url: SITE_URL,
    inLanguage: "pt-BR",
    potentialAction: {
      "@type": "ReadAction",
      target: [absoluteUrl("/sistema-agendamento-barbearia")],
    },
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: homeFaqItems.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareApplicationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </>
  );
}
