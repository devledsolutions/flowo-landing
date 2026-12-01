import { formatBRL } from "@/data/pricing-data";
import { cn } from "@/lib/utils";

interface ListPriceProps {
  /** Catalogue price in R$, shown crossed out. */
  amount: number;
  className?: string;
}

/** "De R$ 379" struck through, with a plain reading for screen readers. */
export function ListPrice({ amount, className }: ListPriceProps) {
  const formatted = formatBRL(amount);
  return (
    <span className={cn("text-muted-ink", className)}>
      <span aria-hidden="true">
        De <s>{formatted}</s>
      </span>
      <span className="sr-only">preço normal {formatted}</span>
    </span>
  );
}

/** Promotion label chip text, e.g. "Promoção de lançamento". */
export function PromotionBadge({ label, className }: { label: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-block rounded-full border border-line px-2.5 py-1 text-caption font-medium text-ink",
        className,
      )}
    >
      {label}
    </span>
  );
}
