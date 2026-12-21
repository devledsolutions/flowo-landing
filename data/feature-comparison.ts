import {
  EQUIPE_EXTRA_PROFESSIONAL,
  findPlan,
  formatBRL,
  PLANS,
  type Plan,
} from "@/data/pricing-data";

/**
 * Feature comparison for /precos. Every row derives from the verified plan
 * facts in data/pricing-data.ts (mirrored from the app backend featureGates
 * and the product spec). No invented tiers, fees, SLAs or integrations.
 * The team rows follow the (possibly live) Equipe extra barber price.
 */

export interface FeatureComparisonItem {
  name: string;
  solo: string | boolean;
  equipe: string | boolean;
  /** Short clarification rendered visibly under the feature name. */
  note?: string;
}

export function buildFeatureComparison(
  plans: readonly Plan[] = PLANS,
): Record<string, FeatureComparisonItem[]> {
  const extra = findPlan(plans, "equipe").extraProfessional ?? EQUIPE_EXTRA_PROFESSIONAL;
  return {
    "Equipe e agenda": [
      {
        name: "Profissionais",
        solo: "1",
        equipe: `${extra.included} incluídos`,
      },
      {
        name: "Cada barbeiro a mais",
        solo: false,
        equipe: `${formatBRL(extra.monthly)}/mês`,
        note: `Além dos ${extra.included} do Equipe. No plano anual, ${formatBRL(extra.annualTotal)} por ano cada`,
      },
      {
        name: "Agendamentos por mês",
        solo: "200",
        equipe: "Ilimitados",
      },
      {
        name: "Unidades",
        solo: "1",
        equipe: "1",
      },
      {
        name: "Histórico de clientes",
        solo: true,
        equipe: true,
        note: "Serviços anteriores, preferências e contato de cada cliente",
      },
    ],
    "IA no WhatsApp": [
      {
        name: "IA que atende, agenda e confirma",
        solo: true,
        equipe: true,
        note: "A IA responde seus clientes e marca o horário na própria conversa",
      },
      {
        name: "Lembretes e confirmação automática",
        solo: true,
        equipe: true,
        note: "O cliente confirma o horário respondendo no WhatsApp",
      },
      {
        name: "Cancelamento pelo WhatsApp",
        solo: true,
        equipe: true,
        note: "O cliente pode cancelar na conversa; o horário volta para a agenda",
      },
      {
        name: "Remarcação pelo WhatsApp",
        solo: false,
        equipe: true,
        note: "Disponível no plano Equipe",
      },
      {
        name: "Mensagens de campanha por mês",
        solo: "50",
        equipe: "150",
        note: "Mensagens promocionais para a sua base de clientes",
      },
    ],
    Pagamentos: [
      {
        name: "Registro da forma de recebimento",
        solo: true,
        equipe: true,
        note: "Dinheiro, maquininha própria ou uma opção integrada quando ativada",
      },
      {
        name: "PIX e cartão Flowo",
        solo: "Opcional",
        equipe: "Opcional",
        note: "Ativação separada; nunca é condição para usar a agenda ou reservar",
      },
    ],
    Calendários: [
      {
        name: "Google Calendar",
        solo: false,
        equipe: true,
        note: "Sincronização automática da agenda",
      },
      {
        name: "Apple Calendar (iCloud)",
        solo: false,
        equipe: true,
        note: "Recebe os compromissos criados ou alterados na Flowo",
      },
      {
        name: "Microsoft Outlook",
        solo: false,
        equipe: true,
        note: "Recebe os compromissos criados ou alterados na Flowo",
      },
    ],
    "Relatórios e acompanhamento": [
      {
        name: "Relatórios de faturamento",
        solo: false,
        equipe: true,
      },
      {
        name: "Canais de suporte",
        solo: "E-mail",
        equipe: "E-mail e WhatsApp",
      },
    ],
  };
}

export const featureComparison = buildFeatureComparison();
