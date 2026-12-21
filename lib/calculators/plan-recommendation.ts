/**
 * Plan rule for the site, adapted from the app's `recommendTier`
 * (packages/backend/convex/modules/featureGates.ts). Only Solo and Equipe are
 * sold: any team goes to Equipe, which includes three professionals and
 * charges each extra barber separately. The limits below are checked against
 * data/flowo-product-contract.json by scripts/check-product-contract.mjs at
 * build time.
 */
export const SOLO_MAX_PROFESSIONALS = 1;
export const EQUIPE_INCLUDED_PROFESSIONALS = 3;
export const EQUIPE_MAX_UNITS = 1;

export const PROFESSIONALS_LIMITS = { min: 1, max: 500 } as const;
export const UNITS_LIMITS = { min: 1, max: 100 } as const;

export type RecommendedPlan = "solo" | "equipe";
export type PlanPriority = "agenda" | "equipe" | "financeiro";

export const PLAN_NAMES: Record<RecommendedPlan, string> = {
  solo: "Solo",
  equipe: "Equipe",
};

export const PLAN_SUMMARIES: Record<RecommendedPlan, string> = {
  solo: "Para quem atende sozinho e quer parar de largar o celular para responder horário.",
  equipe: "Para barbearias com equipe: até três profissionais incluídos e cada barbeiro a mais pago à parte, com agenda, operação e comissões no mesmo lugar.",
};

export const PLAN_PRIORITIES: Record<PlanPriority, { option: string; label: string }> = {
  agenda: { option: "Responder e marcar horários", label: "Agenda e WhatsApp" },
  equipe: { option: "Organizar equipe e comissões", label: "Equipe" },
  financeiro: { option: "Acompanhar caixa e recebimentos", label: "Financeiro" },
};

export const PLAN_RECOMMENDATION_NOTE =
  "A recomendação usa profissionais e unidades. A prioridade só indica por onde começar a configuração.";

function wholeAtLeastOne(value: number): number {
  return Number.isFinite(value) ? Math.max(1, Math.floor(value)) : 1;
}

export function recommendPlan(professionals: number, units: number): RecommendedPlan {
  const pros = wholeAtLeastOne(professionals);
  const branches = wholeAtLeastOne(units);
  if (pros > SOLO_MAX_PROFESSIONALS || branches > EQUIPE_MAX_UNITS) return "equipe";
  return "solo";
}

/** Professionals beyond the ones Equipe includes. */
export function extraProfessionalsFor(professionals: number): number {
  return Math.max(0, wholeAtLeastOne(professionals) - EQUIPE_INCLUDED_PROFESSIONALS);
}

/** One short sentence explaining why the plan fits the reported size. */
export function planRecommendationReason(professionals: number, units: number): string {
  const pros = wholeAtLeastOne(professionals);
  const branches = wholeAtLeastOne(units);
  const plan = recommendPlan(pros, branches);
  const team = `${pros} ${pros === 1 ? "profissional" : "profissionais"}`;
  if (branches > EQUIPE_MAX_UNITS) {
    return `Cada plano cobre 1 unidade. Com ${branches} unidades, comece pelo Equipe em uma delas e fale com a gente para incluir as outras.`;
  }
  if (plan === "equipe") {
    const extra = extraProfessionalsFor(pros);
    if (extra > 0) {
      const others = extra === 1 ? "o outro entra como barbeiro a mais" : `os outros ${extra} entram como barbeiros a mais`;
      return `Com ${team}, o Equipe inclui ${EQUIPE_INCLUDED_PROFESSIONALS} e ${others}.`;
    }
    return `Com ${team} em 1 unidade, o Equipe comporta a equipe toda.`;
  }
  return "Com 1 profissional em 1 unidade, o Solo atende a rotina.";
}
