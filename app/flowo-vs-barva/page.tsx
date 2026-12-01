import { CompetitorComparisonPage } from "@/components/marketing/competitor-comparison-page";
import { getCompetitorComparison } from "@/data/competitor-comparisons";
import { getLivePlans } from "@/lib/live-pricing";
import { buildMetadata } from "@/lib/seo";

const comparison = getCompetitorComparison("barva");

export const metadata = buildMetadata({
  title: comparison.seoTitle,
  description: comparison.seoDescription,
  path: comparison.path,
  type: "article",
  publishedTime: comparison.publishedAt,
  modifiedTime: "2026-07-31",
});

export default async function FlowoVsBarvaPage() {
  const liveComparison = getCompetitorComparison("barva", await getLivePlans());
  return <CompetitorComparisonPage comparison={liveComparison} />;
}
