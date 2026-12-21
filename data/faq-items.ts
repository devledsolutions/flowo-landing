import { FAQItem } from "@/types/faq"
import {
  annualPriceText,
  EQUIPE_EXTRA_PROFESSIONAL,
  findPlan,
  formatBRL,
  monthlyPricePhrase,
  PLANS,
  type Plan,
} from "@/data/pricing-data"

/** FAQ with the prices a new customer pays now; defaults to the static catalogue. */
export function buildFaqItems(plans: readonly Plan[] = PLANS): FAQItem[] {
  const solo = findPlan(plans, "solo")
  const equipe = findPlan(plans, "equipe")
  const extra = equipe.extraProfessional ?? EQUIPE_EXTRA_PROFESSIONAL
  const extraPrice = `${formatBRL(extra.monthly)} por mês (${formatBRL(extra.annualTotal)} no plano anual)`
  return [
  {
    question: "Como funciona o agendamento pelo WhatsApp?",
    answer: "O cliente chama no WhatsApp da barbearia, explica o que precisa e a Flowo consulta a agenda antes de oferecer horários. O agendamento só é criado depois que o cliente escolhe e confirma. A equipe acompanha as conversas e pode assumir o atendimento quando necessário.",
    category: "WhatsApp"
  },
  {
    question: "Meu número pode ser bloqueado?",
    answer: "A Flowo usa a API oficial do WhatsApp, o canal que o próprio WhatsApp oferece para empresas atenderem clientes de forma automática. A Devled, empresa que faz a Flowo, é Provedor de Tecnologia verificado pela Meta, dona do WhatsApp. Bloqueio costuma acontecer com programas não oficiais, que usam o WhatsApp sem autorização.",
    category: "WhatsApp"
  },
  {
    question: "Como funciona o pagamento via PIX?",
    answer: "PIX e cartão integrados são opcionais e usados somente depois do serviço. A barbearia também pode receber em dinheiro ou na própria maquininha e registrar a forma de pagamento na comanda. O Flowo nunca exige sinal ou pagamento para reservar.",
    category: "Pagamento"
  },
  {
    question: "O Flowo sincroniza com meu Google Calendar?",
    answer: "No plano Equipe, você pode conectar Google Calendar, Apple Calendar e Microsoft Outlook. O Google permite sincronização nos dois sentidos; Apple e Outlook recebem os compromissos criados ou alterados na Flowo.",
    category: "Calendário"
  },
  {
    question: "Quanto tempo leva para configurar o Flowo na minha barbearia?",
    answer: "A configuração inclui os dados da barbearia, serviços, profissionais, horários e a conexão do WhatsApp. Antes de ativar o atendimento, a equipe confere as regras e testa o fluxo com você. O tempo varia conforme o número de profissionais e a situação do WhatsApp.",
    category: "Configuração"
  },
  {
    question: "Serve para barbeiro solo ou só para barbearias grandes?",
    answer: `Serve para os dois. O Solo atende um profissional. O Equipe organiza até ${extra.included} profissionais na agenda em uma unidade, com horários individuais e comissão. Se a equipe for maior, cada barbeiro a mais custa ${extraPrice}.`,
    category: "Planos"
  },
  {
    question: "Quanto custa o Flowo?",
    answer: `São dois planos: Solo ${monthlyPricePhrase(solo)}/mês, para um profissional, e Equipe ${monthlyPricePhrase(equipe)}/mês, com até ${extra.included} profissionais. Cada barbeiro a mais no Equipe custa ${extraPrice}. No plano anual você leva 2 meses grátis (o Solo, por exemplo, sai por ${annualPriceText(solo)}/ano). Sem fidelidade.`,
    category: "Planos"
  },
  {
    question: "Tem período de teste grátis?",
    answer: "Sim. Toda barbearia nova testa a Flowo por 14 dias grátis, direto no cadastro. Não pedimos cartão. Os 14 dias começam quando você liga o WhatsApp, e nada é cobrado no fim. É um teste por barbearia. Se quiser continuar, você escolhe um plano e paga.",
    category: "Assinatura"
  },
  {
    question: "Como os lembretes reduzem as faltas?",
    answer: "O sistema envia lembretes antes do horário, direto no WhatsApp do cliente. Ele pode confirmar ou cancelar respondendo à mensagem; no plano Equipe, também pode pedir remarcação. A falta de resposta não cancela nem libera o horário automaticamente.",
    category: "Lembretes"
  },
  {
    question: "Preciso trocar meu número de WhatsApp?",
    answer: "A equipe verifica se o número que você já usa pode ser conectado mantendo sua rotina atual. Quando isso não for possível, as alternativas são explicadas antes da ativação. Seus clientes continuam falando com a barbearia pelo WhatsApp, sem instalar outro aplicativo.",
    category: "WhatsApp"
  },
  {
    question: "Consigo gerenciar vários barbeiros na mesma agenda?",
    answer: `Sim, no plano Equipe, com até ${extra.included} profissionais incluídos e ${formatBRL(extra.monthly)} por mês para cada barbeiro a mais. Cada profissional pode ter horários, folgas, serviços, duração e preços próprios. A Flowo consulta a disponibilidade correta antes de oferecer um horário. A conexão com calendários pessoais também está disponível nesse plano.`,
    category: "Equipe"
  },
  {
    question: "Posso integrar o Flowo com outros sistemas?",
    answer: "O Equipe pode conectar Google Calendar, Apple Calendar e Microsoft Outlook. Pagamentos integrados podem ser ativados separadamente; dinheiro e maquininha própria continuam válidos. Para outra integração, fale com a equipe e confirme o que está disponível para a sua operação.",
    category: "Integrações"
  },
  {
    question: "O sistema guarda histórico dos clientes?",
    answer: "Sim. O histórico reúne cadastro, atendimentos, serviços, observações e situação dos agendamentos. Isso ajuda a equipe a continuar o atendimento com contexto e consultar o que aconteceu antes, sem depender de anotações espalhadas.",
    category: "Clientes"
  },
  {
    question: "Como funciona a assinatura? Tem fidelidade?",
    answer: "A assinatura é mensal ou anual (no anual você leva 2 meses grátis) e começa a valer assim que você contrata. Se contratou pelo site, cancele em Configurações > Plano; se assinou no app, gerencie na App Store ou no Google Play. O cancelamento ao fim do período mantém o acesso até a data já paga. Isso não desconecta o WhatsApp: para pausar a Bia ou desconectar o canal, use Configurações > Integrações > WhatsApp oficial. Não há reembolso automático; pedidos seguem o checkout ou a loja responsável e a legislação aplicável.",
    category: "Assinatura"
  },
  {
    question: "E se eu precisar de ajuda? Tem suporte?",
    answer: "Sim. O Solo inclui suporte por e-mail. O Equipe inclui e-mail e WhatsApp.",
    category: "Suporte"
  }
  ]
}

export const faqItems: FAQItem[] = buildFaqItems()

const homeFaqQuestions = new Set([
  "Como funciona o agendamento pelo WhatsApp?",
  "Meu número pode ser bloqueado?",
  "Como funciona o pagamento via PIX?",
  "Quanto tempo leva para configurar o Flowo na minha barbearia?",
  "Serve para barbeiro solo ou só para barbearias grandes?",
  "Quanto custa o Flowo?",
  "Tem período de teste grátis?",
  "Como funciona a assinatura? Tem fidelidade?",
  "Consigo gerenciar vários barbeiros na mesma agenda?",
  "E se eu precisar de ajuda? Tem suporte?",
])

/** Questions shown on the home page and mirrored in its FAQ structured data. */
export function buildHomeFaqItems(items: FAQItem[]): FAQItem[] {
  return items.filter((item) => homeFaqQuestions.has(item.question))
}

export const homeFaqItems = buildHomeFaqItems(faqItems)
