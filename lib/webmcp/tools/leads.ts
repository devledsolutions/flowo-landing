import { z } from "zod";
import { buildWhatsAppUrl } from "@/components/cta-links";
import { RESOURCE_MATERIALS } from "@/data/resource-materials";
import { leadSubmissionId, settleLeadSubmission } from "@/lib/lead-submission";
import { SITE_URL } from "@/lib/seo";
import type { AcquisitionContext } from "@/providers/segment-provider";
import { cancelledByAssistantError, type LeadConfirmationRequest } from "../confirmation";
import { consentTextWithUrls } from "../consent";
import { defineTool, ToolError } from "../register";

export type LeadToolDeps = {
  getAcquisitionContext: () => AcquisitionContext;
  getAnonymousId: () => string | undefined;
  /**
   * Shows the data and the consent text on the page. Resolves only after the
   * visitor clicks "Autorizar e enviar" and the security check (when the site
   * has one) passes, with its token, or "" when there is no check.
   */
  confirmSubmission: (request: LeadConfirmationRequest, signal: AbortSignal) => Promise<string>;
  fetch: typeof fetch;
};

export const SALES_CONSENT_TEXT = consentTextWithUrls("vendas");
export const MATERIAL_CONSENT_TEXT = consentTextWithUrls("material");

export const SALES_SOURCE = "agent:webmcp:falar_com_vendas";
export const MATERIAL_SOURCE = "agent:webmcp:receber_material";

const CONSENT_ERROR = "A pessoa precisa aceitar o texto de autorização.";
const PAGE_CONFIRMATION =
  "A Flowo mostra os dados na página e só envia depois que a pessoa clicar em Autorizar e enviar.";

/**
 * "+" keeps the digits after it; 10 or 11 bare digits are a Brazilian number
 * with area code. Anything else is rejected instead of guessed.
 */
export function normalizeAgentPhone(value: string): string | null {
  const trimmed = value.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (trimmed.startsWith("+")) {
    return digits.length >= 10 && digits.length <= 15 ? `+${digits}` : null;
  }
  return digits.length === 10 || digits.length === 11 ? `+55${digits}` : null;
}

/** An empty optional field from the agent means "not informed". */
function emptyAsAbsent(value: unknown): unknown {
  return typeof value === "string" && value.trim() === "" ? undefined : value;
}

function optional<T extends z.ZodType>(schema: T) {
  return z.preprocess(emptyAsAbsent, schema.optional());
}

const nameField = z
  .string({ error: "Informe o nome da pessoa." })
  .trim()
  .min(2, { error: "Use pelo menos 2 letras no nome." })
  .max(120, { error: "Use no máximo 120 caracteres no nome." });

const countField = z
  .number({ error: "Use um número inteiro." })
  .int({ error: "Use um número inteiro." })
  .min(1, { error: "Use pelo menos 1." })
  .max(10_000, { error: "Use no máximo 10000." });

const MARKETING_OFF = {
  emailMarketingConsent: false,
  smsMarketingConsent: false,
  whatsappMarketingConsent: false,
} as const;

type LeadResponse = { success?: boolean; message?: string };

function throwIfAborted(signal: AbortSignal): void {
  if (signal.aborted) throw cancelledByAssistantError();
}

async function postLead(
  deps: LeadToolDeps,
  body: Record<string, unknown> & { source: string },
): Promise<void> {
  let response: Response;
  try {
    response = await deps.fetch("/api/lead-capture", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      // The assistant calling the tool again after a failed send repeats the
      // same submission, so the backend does not open a second contact.
      body: JSON.stringify({ ...body, submissionId: leadSubmissionId(body.source) }),
    });
  } catch {
    throw unavailable();
  }

  let data: LeadResponse = {};
  try {
    data = (await response.json()) as LeadResponse;
  } catch {
    data = {};
  }

  if (response.ok && data.success !== false) {
    settleLeadSubmission(body.source);
    return;
  }

  if (response.status === 400 && data.message === "Falha na verificação anti-bot.") {
    throw new ToolError(
      "verificacao_falhou",
      "A verificação de segurança não passou.",
      "Peça para a pessoa recarregar a página e chame a ferramenta de novo.",
    );
  }
  if (response.status === 400) {
    throw new ToolError(
      "entrada_invalida",
      data.message || "Os dados foram recusados.",
      "Confira os dados com a pessoa e chame a ferramenta de novo.",
    );
  }
  if (response.status === 429) {
    const retryAfter = Number(response.headers.get("Retry-After")) || 60;
    throw new ToolError(
      "limite_de_tentativas",
      "Muitas tentativas em sequência.",
      `Espere ${retryAfter} segundos antes de tentar de novo.`,
    );
  }
  throw unavailable();
}

function unavailable(): ToolError {
  return new ToolError(
    "indisponivel",
    "Não foi possível enviar agora.",
    "Tente de novo em alguns minutos ou ofereça o WhatsApp da Flowo.",
    buildWhatsAppUrl(),
  );
}

function acquisition(deps: LeadToolDeps) {
  return { ...deps.getAcquisitionContext(), segmentAnonymousId: deps.getAnonymousId() };
}

/**
 * Asks the visitor, sends only after the click, and checks the call was not
 * cancelled right before the request leaves the browser.
 */
async function confirmThenPost(
  deps: LeadToolDeps,
  request: LeadConfirmationRequest,
  signal: AbortSignal,
  body: Record<string, unknown> & { source: string },
): Promise<void> {
  throwIfAborted(signal);
  const turnstileToken = await deps.confirmSubmission(request, signal);
  throwIfAborted(signal);
  await postLead(deps, { ...body, turnstileToken });
}

export function createFalarComVendas(getDeps: () => LeadToolDeps) {
  return defineTool({
    name: "falar_com_vendas",
    title: "Pedir contato da equipe comercial da Flowo",
    description: `Envia o contato da pessoa para a equipe comercial da Flowo, que responde pelo WhatsApp informado. Use só quando a pessoa pedir para falar com a Flowo, ver uma demonstração ou tiver mais de uma unidade. Antes de chamar, mostre à pessoa este texto e peça que ela confirme: "${SALES_CONSENT_TEXT}" Envie consentimento=true somente se ela aceitou. ${PAGE_CONFIRMATION} Esta ferramenta não inscreve ninguém em mensagens de marketing.`,
    input: z.object({
      nome: nameField.describe("Nome de quem pede o contato."),
      whatsapp: z
        .string({ error: "Informe o WhatsApp com DDD." })
        .refine((value) => normalizeAgentPhone(value) !== null, {
          error: "Use o WhatsApp com DDD, por exemplo (11) 98765-4321, ou com + e o código do país.",
        })
        .describe("WhatsApp com DDD, por exemplo (11) 98765-4321, ou com + e o código do país."),
      email: optional(z.email({ error: "Informe um e-mail válido." })).describe(
        "E-mail, se a pessoa quiser informar.",
      ),
      nome_barbearia: optional(
        z.string({ error: "Use texto." }).trim().max(160, { error: "Use no máximo 160 caracteres." }),
      ).describe("Nome da barbearia."),
      profissionais: optional(countField).describe("Profissionais que atendem."),
      unidades: optional(countField).describe("Unidades da barbearia."),
      mensagem: optional(
        z.string({ error: "Use texto." }).trim().max(500, { error: "Use no máximo 500 caracteres." }),
      ).describe("O que a pessoa quer conversar."),
      consentimento: z
        .literal(true, { error: CONSENT_ERROR })
        .describe(`true somente se a pessoa leu e aceitou: "${SALES_CONSENT_TEXT}"`),
    }),
    annotations: { readOnlyHint: false, consequentialHint: true },
    run: async (input, { signal }) => {
      const deps = getDeps();
      const whatsapp = normalizeAgentPhone(input.whatsapp);
      if (!whatsapp) throw new Error("validated phone became invalid");
      const campos = [
        { rotulo: "Nome", valor: input.nome },
        { rotulo: "WhatsApp", valor: whatsapp },
        ...(input.email ? [{ rotulo: "E-mail", valor: input.email }] : []),
        ...(input.nome_barbearia ? [{ rotulo: "Barbearia", valor: input.nome_barbearia }] : []),
        ...(input.profissionais ? [{ rotulo: "Profissionais", valor: String(input.profissionais) }] : []),
        ...(input.unidades ? [{ rotulo: "Unidades", valor: String(input.unidades) }] : []),
        ...(input.mensagem ? [{ rotulo: "Mensagem", valor: input.mensagem }] : []),
      ];
      await confirmThenPost(
        deps,
        { titulo: "Pedido de contato com a equipe comercial", campos, consentimento: "vendas" },
        signal,
        {
          name: input.nome,
          email: input.email,
          whatsapp,
          source: SALES_SOURCE,
          businessName: input.nome_barbearia,
          professionalsCount: input.profissionais,
          unitsCount: input.unidades,
          consent: true,
          salesContactRequestChannels: ["whatsapp"],
          salesContactRequestMessage: input.mensagem,
          ...MARKETING_OFF,
          ...acquisition(deps),
        },
      );
      return {
        dados: {
          registrado: true,
          mensagem: "Contato registrado. A equipe comercial da Flowo vai chamar no WhatsApp informado.",
        },
      };
    },
  });
}

const MATERIAL_IDS = RESOURCE_MATERIALS.map((material) => material.id) as [string, ...string[]];

export function createReceberMaterial(getDeps: () => LeadToolDeps) {
  return defineTool({
    name: "receber_material",
    title: "Receber um material gratuito da Flowo",
    description: `Envia por e-mail um material gratuito da Flowo e devolve o link para baixar. Use depois de buscar_materiais. Antes de chamar, mostre à pessoa este texto e peça que ela confirme: "${MATERIAL_CONSENT_TEXT}" Envie consentimento=true somente se ela aceitou. ${PAGE_CONFIRMATION} Esta ferramenta não inscreve ninguém em mensagens de marketing.`,
    input: z.object({
      material_id: z
        .enum(MATERIAL_IDS, { error: "Use um material_id devolvido por buscar_materiais." })
        .describe("material_id devolvido por buscar_materiais."),
      nome: nameField.describe("Nome de quem vai receber."),
      email: z.email({ error: "Informe um e-mail válido." }).describe("E-mail que vai receber o material."),
      consentimento: z
        .literal(true, { error: CONSENT_ERROR })
        .describe(`true somente se a pessoa leu e aceitou: "${MATERIAL_CONSENT_TEXT}"`),
    }),
    annotations: { readOnlyHint: false, consequentialHint: true },
    run: async (input, { signal }) => {
      const deps = getDeps();
      const material = RESOURCE_MATERIALS.find((item) => item.id === input.material_id);
      if (!material) throw new Error("validated material is missing");
      await confirmThenPost(
        deps,
        {
          titulo: "Envio de material gratuito",
          campos: [
            { rotulo: "Material", valor: material.title },
            { rotulo: "Nome", valor: input.nome },
            { rotulo: "E-mail", valor: input.email },
          ],
          consentimento: "material",
        },
        signal,
        {
          name: input.nome,
          email: input.email,
          source: MATERIAL_SOURCE,
          requestedResource: material.requestedResource,
          consent: true,
          ...MARKETING_OFF,
          ...acquisition(deps),
        },
      );
      return {
        dados: {
          titulo: material.title,
          formato: material.format,
          link_para_baixar: `${SITE_URL}${material.downloadUrl}`,
          mensagem: "O link para baixar já está liberado. O envio por e-mail foi pedido e pode levar alguns minutos.",
        },
      };
    },
  });
}
