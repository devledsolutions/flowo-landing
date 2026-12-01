import { FAQSection } from "@/components/faq-section";
import { buildFaqItems, buildHomeFaqItems } from "@/data/faq-items";
import { getLivePlans } from "@/lib/live-pricing";

export default async function FAQ({ compact = false }: { compact?: boolean }) {
  const items = buildFaqItems(await getLivePlans());
  return (
    <section aria-label="Perguntas frequentes" className="section-normal">
      <div className="container-page">
        <FAQSection
          title="Perguntas frequentes"
          description="Respostas diretas antes de contratar"
          items={compact ? buildHomeFaqItems(items) : items}
          showSearch={!compact}
        />
      </div>
    </section>
  );
}
