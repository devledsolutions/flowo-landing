import { LeadCaptureModal } from "../lead-capture-modal";
import { SIGNUP_URL } from "./links";
import { TrackedLink } from "@/components/analytics/tracked-link";

const CTA_BASE =
  "inline-flex h-12 items-center justify-center rounded-full px-8 text-sm font-medium transition-colors duration-200 ease-out-quint";

/**
 * Closing band for /precos: full-bleed ink section with the page's serif
 * statement.
 */
export function PricingCTA() {
  return (
    <section
      aria-labelledby="pricing-cta-title"
      className="on-ink relative isolate overflow-hidden"
    >
      <div className="container-page section-loose relative text-center">
        <h2
          id="pricing-cta-title"
          className="mx-auto max-w-[22ch] font-serif text-h2 font-medium tracking-[-0.008em] text-ink"
        >
          Enquanto você corta, a IA atende.
        </h2>
        <p className="mx-auto mt-4 max-w-measure text-lead text-muted-ink">
          Crie sua conta, ligue o WhatsApp e teste 14 dias grátis. Sem cartão,
          e nada é cobrado no fim.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <TrackedLink
            href={SIGNUP_URL}
            event="CTA Clicked"
            properties={{
              page: "/precos",
              placement: "closing",
              destination: "dashboard_signup",
              intent: "start_now",
            }}
            className={`${CTA_BASE} bg-ink text-cream hover:bg-ink-strong`}
          >
            Testar 14 dias grátis
          </TrackedLink>
          <LeadCaptureModal>
            <button
              type="button"
              className={`${CTA_BASE} border border-line text-ink hover:bg-surface`}
            >
              Tirar dúvidas
            </button>
          </LeadCaptureModal>
        </div>
      </div>
    </section>
  );
}
