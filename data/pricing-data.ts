import { Calendar, MessageCircle, Shield, Star, Users } from 'lucide-react'

/**
 * SINGLE SOURCE OF TRUTH for Flowo pricing on the landing site.
 * Public commercial contract for the landing site: Solo and Equipe, both with
 * published prices. Equipe includes three professionals and charges each
 * extra barber separately.
 * Every new signup gets one free 14-day trial per barbershop: no card, the
 * days start when WhatsApp is connected, and nothing is charged at the end.
 * Any component or JSON-LD that shows a price MUST import from here.
 */

export type PlanId = 'solo' | 'equipe'
export type BillingCycle = 'monthly' | 'yearly'

/** Catalogue prices shown crossed out while a promotion is live (R$, whole reais). */
export interface PlanListPrices {
  monthly: number
  annualTotal: number
  annualPerMonth: number
}

/**
 * Set only by lib/live-pricing.ts when the backend reports an active promotion.
 * Static data never carries one. `monthly`/`annualTotal`/`annualPerMonth` on the
 * plan are then the promotional prices a new customer pays now.
 */
export interface PlanPromotion {
  label: string
  placesLeft: number | null
  list: PlanListPrices
}

/** Professionals in the plan price and what each extra barber costs (R$, whole reais). */
export interface ExtraProfessionalPrice {
  included: number
  monthly: number
  annualTotal: number
}

export interface PublishedPricePlan {
  id: PlanId
  name: string
  description: string
  isPopular?: boolean
  /**
   * Verified plan facts (backend featureGates.ts + product spec §3a). A plan
   * with `extraProfessional` leaves its team size out: planFeatures() derives
   * that line and the extra barber price from the (possibly live) price.
   */
  features: string[]
  /** R$ per month, monthly billing. */
  monthly: number
  /** R$ per year, annual billing (equals 10x monthly: 2 months free). */
  annualTotal: number
  /** Rounded R$/month equivalent when billed annually. */
  annualPerMonth: number
  promotion?: PlanPromotion
  extraProfessional?: ExtraProfessionalPrice
}

export type Plan = PublishedPricePlan

export const PRICE_VALID_UNTIL = '2026-12-31'
export const ANNUAL_DISCOUNT_LABEL = '2 meses grátis'

export function annualNote(plan: PublishedPricePlan): string {
  if (plan.annualTotal === 10 * plan.monthly) return ' · 2 meses grátis'
  return plan.annualTotal > 12 * plan.monthly ? ' · O mensal custa menos em 12 meses' : ''
}
export const CURRENCY = 'BRL'

/** Fallback when the app does not report the extra barber price. */
export const EQUIPE_EXTRA_PROFESSIONAL: ExtraProfessionalPrice = {
  included: 3,
  monthly: 99,
  annualTotal: 990,
}

export const PLANS: readonly Plan[] = [
  {
    id: 'solo',
    name: 'Solo',
    description: 'Para o barbeiro que trabalha sozinho e quer a IA atendendo no WhatsApp.',
    monthly: 99,
    annualTotal: 990,
    annualPerMonth: 83,
    features: [
      '1 profissional',
      'Até 200 agendamentos por mês',
      'IA no WhatsApp: atende, agenda e confirma',
      'Cancelamento pelo WhatsApp',
      'Lembretes e confirmação automática',
      'Pagamentos integrados opcionais',
      'Histórico de clientes',
      '50 mensagens de campanha por mês',
      'Suporte por e-mail',
    ],
  },
  {
    id: 'equipe',
    name: 'Equipe',
    description: 'Para barbearias com equipe: agenda de todos os barbeiros em um lugar.',
    monthly: 789,
    annualTotal: 7890,
    annualPerMonth: 658,
    isPopular: true,
    extraProfessional: EQUIPE_EXTRA_PROFESSIONAL,
    features: [
      'Comissão da equipe calculada na comanda',
      'Agendamentos ilimitados',
      'IA no WhatsApp: atende, agenda e confirma',
      'Cancelamento e remarcação pelo WhatsApp',
      'Sincronização com Google, Apple e Outlook',
      'Relatórios de faturamento',
      'Pagamentos integrados opcionais',
      '150 mensagens de campanha por mês',
      'Suporte por e-mail e WhatsApp',
    ],
  },
] as const

export const PRICING = {
  currency: CURRENCY,
  priceValidUntil: PRICE_VALID_UNTIL,
  annualDiscountLabel: ANNUAL_DISCOUNT_LABEL,
  plans: PLANS,
} as const

export function getPlan(id: PlanId): Plan {
  const plan = PLANS.find((p) => p.id === id)
  if (!plan) throw new Error(`Unknown plan: ${id}`)
  return plan
}

/** "R$ 379" (pt-BR, no cents). */
export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value)
}

/** Price for a cycle: monthly price, or the R$/month equivalent when annual. */
export function planPriceForCycle(plan: Plan, cycle: BillingCycle): number {
  return cycle === 'yearly' ? plan.annualPerMonth : plan.monthly
}

/** Plan lookup in a (possibly live) list; falls back to the static catalogue. */
export function findPlan(plans: readonly Plan[], id: PlanId): Plan {
  return plans.find((p) => p.id === id) ?? getPlan(id)
}

/** Catalogue price for a cycle when a promotion is live, otherwise null. */
export function planListPriceForCycle(plan: Plan, cycle: BillingCycle): number | null {
  if (!plan.promotion) return null
  return cycle === 'yearly' ? plan.promotion.list.annualPerMonth : plan.promotion.list.monthly
}

/** For sentences like "Solo por R$ 379", or "Solo de R$ 379 por R$ 197" while a promotion is live. */
export function monthlyPricePhrase(plan: PublishedPricePlan): string {
  return plan.promotion
    ? `de ${formatBRL(plan.promotion.list.monthly)} por ${formatBRL(plan.monthly)}`
    : `por ${formatBRL(plan.monthly)}`
}

/** Plain-text price for feeds: "R$ 379/mês" or "de R$ 379 por R$ 197/mês (rótulo)". */
export function monthlyPriceText(plan: PublishedPricePlan): string {
  return plan.promotion
    ? `de ${formatBRL(plan.promotion.list.monthly)} por ${formatBRL(plan.monthly)}/mês (${plan.promotion.label})`
    : `${formatBRL(plan.monthly)}/mês`
}

/** Plain-text annual price: "R$ 3.790" or "de R$ 3.790 por R$ 1.970". */
export function annualPriceText(plan: PublishedPricePlan): string {
  return plan.promotion
    ? `de ${formatBRL(plan.promotion.list.annualTotal)} por ${formatBRL(plan.annualTotal)}`
    : formatBRL(plan.annualTotal)
}

/** "Até 3 profissionais na agenda". */
export function includedProfessionalsText(extra: ExtraProfessionalPrice): string {
  return `Até ${extra.included} profissionais na agenda`
}

/** "Cada barbeiro a mais: R$ 99 por mês", or the yearly amount on the annual cycle. */
export function extraProfessionalText(plan: Plan, cycle: BillingCycle = 'monthly'): string | null {
  const extra = plan.extraProfessional
  if (!extra) return null
  return cycle === 'yearly'
    ? `Cada barbeiro a mais: ${formatBRL(extra.annualTotal)} por ano`
    : `Cada barbeiro a mais: ${formatBRL(extra.monthly)} por mês`
}

/** Plan facts for display, with the team size and extra barber price first. */
export function planFeatures(plan: Plan, cycle: BillingCycle = 'monthly'): string[] {
  const extra = plan.extraProfessional
  if (!extra) return [...plan.features]
  return [includedProfessionalsText(extra), extraProfessionalText(plan, cycle)!, ...plan.features]
}

/** schema.org add-on Offer with the extra barber price, spread into a plan Offer. */
export function extraProfessionalAddOn(plan: Plan): { addOn?: Record<string, string> } {
  const extra = plan.extraProfessional
  if (!extra) return {}
  return {
    addOn: {
      '@type': 'Offer',
      name: `Barbeiro a mais no plano ${plan.name}`,
      description: `Por mês, para cada profissional além dos ${extra.included} incluídos`,
      price: String(extra.monthly),
      priceCurrency: CURRENCY,
    },
  }
}

/* ------------------------------------------------------------------ */
/* Legacy shape kept so existing components compile until the redesign
   replaces them.  */
/* ------------------------------------------------------------------ */

export const pricingPlans = PLANS.map((plan) => ({
  name: plan.name,
  description: plan.description,
  monthlyPrice: plan.monthly,
  yearlyPrice: plan.annualPerMonth,
  isPopular: plan.isPopular,
  features: planFeatures(plan),
}))

export const featuredResources = [
  {
    icon: Star,
    title: 'IA que atende como gente',
    description: 'Atendimento no WhatsApp 24/7 que entende linguagem natural e agenda automaticamente',
    benefits: [
      'Resposta em segundos, mesmo com a barbearia cheia',
      'Cliente marca e cancela pelo chat; no Equipe, também remarca',
    ],
  },
  {
    icon: MessageCircle,
    title: 'Confirmação automática',
    description: 'Lembretes e confirmação pelo WhatsApp antes do horário marcado, sem esforço da equipe',
    benefits: [
      'Cliente confirma ou cancela respondendo à mensagem',
      'Menos cadeira vazia por esquecimento',
    ],
  },
  {
    icon: Calendar,
    title: 'Sync de calendários',
    description: 'No Equipe, conecte Google Calendar, Apple Calendar e Microsoft Outlook',
    benefits: [
      'Google sincroniza nos dois sentidos',
      'Apple e Outlook recebem os compromissos da Flowo',
    ],
  },
  {
    icon: Shield,
    title: 'Recebimento do seu jeito',
    description: 'Registre dinheiro e maquininha própria ou ative PIX e cartão Flowo',
    benefits: [
      'Pagamento integrado é opcional e pós-atendimento',
      'Conformidade com LGPD e dados protegidos',
    ],
  },
  {
    icon: Users,
    title: 'Suporte humanizado',
    description: 'Canais de suporte definidos conforme o plano contratado',
    benefits: [
      'Solo por e-mail',
      'Equipe por e-mail e WhatsApp',
    ],
  },
]

export const trustSignals = [
  {
    icon: 'Shield',
    title: 'Segurança de dados',
    description: 'Seus dados e os dos seus clientes protegidos',
  },
  {
    icon: 'ThumbsUp',
    title: 'Sem fidelidade',
    description: 'Cancele quando quiser, sem multa',
  },
  {
    icon: 'CreditCard',
    title: 'Pagamento seguro',
    description: 'Assinatura por PIX ou cartão',
  },
]
