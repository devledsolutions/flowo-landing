import { PLANS, type Plan } from "@/data/pricing-data";

/**
 * Plans the WebMCP tools answer with. The site layout hands over the live
 * prices (promotion included); until then the static catalogue applies.
 */
let current: readonly Plan[] = PLANS;

export function setWebMcpPlans(plans: readonly Plan[]): void {
  current = plans;
}

export function getWebMcpPlans(): readonly Plan[] {
  return current;
}
