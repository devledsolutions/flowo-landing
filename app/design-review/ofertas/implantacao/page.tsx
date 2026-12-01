import type { Metadata } from "next";
import { findPlan } from "@/data/pricing-data";
import { getLivePlans } from "@/lib/live-pricing";
import { ImplementationLanding } from "@/components/design-review/lead-offer-landing";

export const metadata: Metadata = {
  title: "Mockup: Recepção sem Interrupção",
  robots: { index: false, follow: false },
};

export default async function ImplementationOfferReviewPage() {
  const soloPlan = findPlan(await getLivePlans(), "solo");
  return <ImplementationLanding soloPlan={soloPlan} />;
}
