"use client";

import { useEffect, useRef } from "react";
import { buildSignupUrl } from "@/components/cta-links";
import { formatBRL } from "@/data/pricing-data";
import type { PricingAnnouncement } from "@/lib/live-pricing";

const HEIGHT_VAR = "--announcement-bar-height";

/** "Promoção de lançamento" reads as "na promoção de lançamento" mid-sentence. */
function inSentence(label: string): string {
  return label.charAt(0).toLocaleLowerCase("pt-BR") + label.slice(1);
}

/**
 * Slim bar above the fixed navigation. It publishes its measured height in
 * `--announcement-bar-height`, which the fixed headers and the body offset use.
 * The layout sets an estimate before hydration so the first paint is stable.
 */
export function PromotionAnnouncementBar({ announcement }: { announcement: PricingAnnouncement }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const solo = <strong className="font-bold">{formatBRL(announcement.soloMonthly)}</strong>;
  const equipe = announcement.equipePromotion;

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const root = document.documentElement;
    const publish = () => root.style.setProperty(HEIGHT_VAR, `${element.offsetHeight}px`);
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty(HEIGHT_VAR);
    };
  }, []);

  return (
    <a
      ref={ref}
      href={buildSignupUrl({ campaign: "announcement_bar", content: "solo_price_trial" })}
      data-promotion-bar="true"
      className="fixed inset-x-0 top-0 z-[60] flex min-h-9 items-center justify-center bg-ink px-4 py-1.5 text-center text-caption font-medium leading-snug text-cream underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-cream"
    >
      <span className="sm:hidden">
        Solo a {solo} por mês. Teste 14 dias grátis <span aria-hidden="true">→</span>
      </span>
      <span className="hidden sm:inline">
        Solo a {solo} por mês
        {equipe ? (
          <>
            {" "}e Equipe a <strong className="font-bold">{formatBRL(equipe.monthly)}</strong> na {inSentence(equipe.label)}
          </>
        ) : null}
        . Teste 14 dias grátis, sem cartão <span aria-hidden="true">→</span>
      </span>
    </a>
  );
}
