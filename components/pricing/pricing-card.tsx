"use client";

import { Check } from "lucide-react";
import { LeadCaptureModal } from "../lead-capture-modal";
import { cn } from "@/lib/utils";
import {
  ANNUAL_DISCOUNT_LABEL,
  formatBRL,
  planListPriceForCycle,
  planPriceForCycle,
  type BillingCycle,
  type Plan,
} from "@/data/pricing-data";
import { buildSignupUrl } from "@/components/cta-links";
import { ListPrice, PromotionBadge } from "@/components/pricing/list-price";
import { TrackedLink } from "@/components/analytics/tracked-link";
export const ENTERPRISE_EXPERIMENT_KEY = "enterprise-value-proposition-v1";

interface PricingCardProps {
  plan: Plan;
  cycle: BillingCycle;
  experimentVariant?: string | null;
}

const CTA_BASE =
  "inline-flex h-11 w-full items-center justify-center rounded-full text-sm font-medium transition-colors duration-200 ease-out-quint";

export function PricingCard({ plan, cycle, experimentVariant }: PricingCardProps) {
  const isPopular = Boolean(plan.isPopular);
  const price = plan.salesLed ? null : planPriceForCycle(plan, cycle);
  const listPrice = planListPriceForCycle(plan, cycle);
  const signupUrl = plan.salesLed
    ? null
    : buildSignupUrl({
        plan: plan.id,
        cycle,
        campaign: "pricing_page",
        content: `pricing_card_${plan.id}`,
      });
  const implementationVariant =
    plan.salesLed && experimentVariant === "implementation";

  return (
    <article
      aria-label={`Plano ${plan.name}`}
      className={cn(
        "flex h-full flex-col rounded-[14px] p-7 sm:p-8",
        isPopular ? "on-ink shadow-card" : "border border-line bg-surface"
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-xl font-semibold text-ink">{plan.name}</h3>
        {isPopular && (
          <p className="whitespace-nowrap rounded-full border border-line px-2.5 py-1 text-caption font-medium text-ink">
            Para equipes
          </p>
        )}
      </div>
      <p className="mt-2 text-sm text-muted-ink">{plan.description}</p>

      {plan.salesLed ? (
        <>
          <p className="mt-7 text-[2.35rem] font-bold leading-none tracking-tight text-ink">
            {plan.consultationLabel}
          </p>
          <p className="mt-2.5 min-h-10 text-caption text-muted-ink">
            {implementationVariant
              ? "Planejamento, implantação e cobrança definidos com a sua equipe."
              : "Proposta e implantação desenhadas para a sua operação."}
          </p>
        </>
      ) : (
        <>
          {listPrice !== null && !plan.salesLed && plan.promotion && (
            <p className="mt-7 flex flex-wrap items-center gap-2">
              <ListPrice amount={listPrice} className="text-sm" />
              <PromotionBadge label={plan.promotion.label} />
            </p>
          )}
          <p
            className={cn("flex items-baseline gap-1.5", listPrice !== null ? "mt-2" : "mt-7")}
            aria-live="polite"
          >
            {listPrice !== null && <span className="sr-only">preço promocional </span>}
            <span className="text-sm font-medium text-muted-ink">R$</span>
            <span className="text-[2.75rem] font-bold leading-none tracking-tight text-ink tabular-nums">
              {price?.toLocaleString("pt-BR")}
            </span>
            <span className="text-sm text-muted-ink">/mês</span>
          </p>
          <p className="mt-2.5 text-caption text-muted-ink">
            {cycle === "yearly"
              ? `${formatBRL(plan.annualTotal)} faturados uma vez ao ano · ${ANNUAL_DISCOUNT_LABEL}`
              : "Faturado mês a mês"}
          </p>
        </>
      )}

      <div className="mt-7">
        {signupUrl === null ? (
          <LeadCaptureModal
            intent="enterprise"
            source="enterprise_pricing_page"
            experimentKey={ENTERPRISE_EXPERIMENT_KEY}
            experimentVariant={experimentVariant}
          >
            <button
              type="button"
              className={cn(
                CTA_BASE,
                "border border-line bg-transparent text-ink hover:bg-surface-2"
              )}
            >
              {implementationVariant ? "Planejar implantação" : "Falar com um especialista"}
            </button>
          </LeadCaptureModal>
        ) : (
          <TrackedLink
            href={signupUrl}
            event="CTA Clicked"
            properties={{
              page: "/precos",
              plan: plan.id,
              placement: `pricing_card_${plan.id}`,
              destination: "dashboard_signup",
              intent: "start_plan",
              billing_cycle: cycle,
            }}
            aria-label={`Testar 14 dias grátis no plano ${plan.name}`}
            className={cn(CTA_BASE, "bg-ink text-cream hover:bg-ink-strong")}
          >
            Testar 14 dias grátis
          </TrackedLink>
        )}
        <p className="mt-3 text-center text-caption text-muted-ink">
          {plan.salesLed
            ? "Contratação e ativação acompanhadas pelo time Flowo"
            : "Sem cartão. Nada é cobrado no fim do teste"}
        </p>
      </div>

      <ul className="mt-7 flex-1 space-y-3 border-t border-line pt-6">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5 text-sm text-ink">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-ink" aria-hidden />
            {feature}
          </li>
        ))}
      </ul>
    </article>
  );
}
