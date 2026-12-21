// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import AIChatbot from "@/components/ai-chatbot";
import { parsePublicPlanPrices } from "@/lib/live-pricing";

declare global { var IS_REACT_ACT_ENVIRONMENT: boolean | undefined; }

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

function click(label: string) {
  const button = [...container.querySelectorAll("button")].find(
    (item) => item.getAttribute("aria-label") === label || item.textContent?.trim() === label,
  );
  if (!button) throw new Error(`button not found: ${label}`);
  act(() => button.click());
}

async function priceAnswer(element: React.ReactElement): Promise<string> {
  await act(async () => root.render(element));
  click("Abrir ajuda rápida");
  click("Quanto custa?");
  return (container.textContent ?? "").replaceAll("\u00a0", " ");
}

describe("help chat price answer", () => {
  it("names the two plans and the extra barber price, without Empresarial", async () => {
    const answer = await priceAnswer(<AIChatbot />);
    expect(answer).toContain("Solo R$ 99/mês e Equipe R$ 789/mês");
    expect(answer).toContain("O Equipe inclui até 3 profissionais");
    expect(answer).toContain("cada barbeiro a mais custa R$ 99 por mês");
    expect(answer).not.toContain("Empresarial");
  });

  it("uses the live extra barber price", async () => {
    const live = parsePublicPlanPrices([
      { tier: "basic", monthlyCents: 9900, yearlyCents: 99000, listMonthlyCents: 9900, listYearlyCents: 99000, promotion: null },
      {
        tier: "pro", monthlyCents: 24900, yearlyCents: 249000, listMonthlyCents: 78900, listYearlyCents: 789000,
        promotion: { label: "Promoção de lançamento", placesLeft: null },
        extraProfessional: { includedProfessionals: 3, monthlyCents: 7900, yearlyCents: 79000 },
      },
    ])!;
    const answer = await priceAnswer(<AIChatbot plans={live.plans} />);
    expect(answer).toContain("Equipe de R$ 789 por R$ 249/mês (Promoção de lançamento)");
    expect(answer).toContain("cada barbeiro a mais custa R$ 79 por mês");
  });
});
