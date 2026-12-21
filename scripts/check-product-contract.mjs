import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const contractPath = path.join(root, "data", "flowo-product-contract.json");
const pricingPath = path.join(root, "data", "pricing-data.ts");
const contract = JSON.parse(fs.readFileSync(contractPath, "utf8"));
const pricing = fs.readFileSync(pricingPath, "utf8");

const errors = [];
const expect = (condition, message) => {
  if (!condition) errors.push(message);
};

expect(contract.version === "2026-12-20.2", "contract version is stale");
expect(contract.positioning.headline.includes("tem horário hoje?"), "positioning headline drifted");
expect(contract.trial.durationDays === 14, "trial duration must remain 14 days");
expect(contract.trial.requiresCard === false, "trial must not require a card");
expect(contract.trial.autoRenew === false, "trial must not auto-renew");
expect(contract.trial.mode === "self_service", "trial must be self-service at signup");
expect(contract.trial.startsAfter === "whatsapp_connected", "trial must start when WhatsApp is connected");
expect(contract.onboarding.paymentsRequiredForOnboarding === false, "payments must stay optional during onboarding");
expect(contract.cancellation.web === "manage_in_flowo", "web cancellation authority drifted");
expect(contract.cancellation.appStore === "manage_in_store", "App Store cancellation authority drifted");
expect(contract.cancellation.playStore === "manage_in_store", "Google Play cancellation authority drifted");
expect(contract.cancellation.accessUntilPaidPeriodEnd === true, "paid-period access policy drifted");
expect(contract.cancellation.whatsapp.managedSeparately === true, "WhatsApp cancellation boundary drifted");
expect(contract.cancellation.whatsapp.disconnectOnPeriodEndCancellation === false, "period-end cancellation must not disconnect WhatsApp");
expect(contract.nativeStoreCatalog.plans.solo.monthlyPriceCents === 44900, "native Solo monthly price drifted");
expect(contract.nativeStoreCatalog.plans.solo.yearlyPriceCents === 449000, "native Solo annual price drifted");
expect(contract.nativeStoreCatalog.plans.equipe.monthlyPriceCents === 92900, "native Equipe monthly price drifted");
expect(contract.nativeStoreCatalog.plans.equipe.yearlyPriceCents === 929000, "native Equipe annual price drifted");

expect(contract.plans.solo.monthlyPriceCents === 9900, "Solo monthly price drifted");
expect(contract.plans.solo.yearlyPriceCents === 99000, "Solo annual price drifted");
expect(
  JSON.stringify(Object.keys(contract.plans)) === JSON.stringify(["solo", "equipe"]),
  "only Solo and Equipe are sold on the site",
);
expect(!/empresarial/i.test(pricing), "the Empresarial plan must stay out of pricing data");
const equipeContract = contract.plans.equipe;
expect(equipeContract.includedProfessionals === 3, "Equipe must include 3 professionals");
expect(equipeContract.extraProfessional?.monthlyPriceCents === 9900, "Equipe extra barber monthly price drifted");
expect(equipeContract.extraProfessional?.yearlyPriceCents === 99000, "Equipe extra barber annual price drifted");
expect(equipeContract.maxUnits === 1, "Equipe must cover one unit");
const extraBlock = pricing.match(/export const EQUIPE_EXTRA_PROFESSIONAL[\s\S]*?\n\}/)?.[0] ?? "";
for (const value of [
  `included: ${equipeContract.includedProfessionals},`,
  `monthly: ${equipeContract.extraProfessional?.monthlyPriceCents / 100},`,
  `annualTotal: ${equipeContract.extraProfessional?.yearlyPriceCents / 100},`,
]) {
  expect(extraBlock.includes(value), `Equipe extra barber fallback drifted: ${value}`);
}
expect(pricing.includes("Cada barbeiro a mais"), "extra barber copy disappeared");
const expected = {
  solo: ["monthly: 99,", "annualTotal: 990,", "annualPerMonth: 83,"],
  equipe: ["monthly: 789", "annualTotal: 7890", "annualPerMonth: 658"],
};
for (const [plan, values] of Object.entries(expected)) {
  const block = pricing.match(new RegExp(`id: '${plan}',[\\s\\S]*?(?=\\n  },|\\n    id:|\\n\\] as const)`))?.[0] ?? "";
  for (const value of values) expect(block.includes(value), `${plan} pricing drifted: ${value}`);
}
expect(!pricing.includes("monthly: 249") && !pricing.includes("monthly: 549"), "old public prices remain in pricing data");
expect(pricing.includes("Pagamentos integrados opcionais"), "optional payment capability disappeared");
const pricingSection = fs.readFileSync(path.join(root, "components", "home-pricing-section.tsx"), "utf8");
expect(pricingSection.includes("14 dias"), "free trial copy disappeared");

// The plan recommendation runs in the browser, so it cannot import the contract.
// Its limits are read as text here and compared with the contract at build time.
const planRecommendation = fs.readFileSync(path.join(root, "lib", "calculators", "plan-recommendation.ts"), "utf8");
const recommendationLimit = (name) => {
  const match = planRecommendation.match(new RegExp(`export const ${name} = (\\d+);`));
  return match ? Number(match[1]) : undefined;
};
expect(
  recommendationLimit("SOLO_MAX_PROFESSIONALS") === contract.plans.solo.maxProfessionals,
  "plan recommendation Solo professional limit drifted from the contract",
);
expect(
  recommendationLimit("EQUIPE_INCLUDED_PROFESSIONALS") === equipeContract.includedProfessionals,
  "plan recommendation Equipe professional limit drifted from the contract",
);
expect(
  recommendationLimit("EQUIPE_MAX_UNITS") === equipeContract.maxUnits,
  "plan recommendation Equipe unit limit drifted from the contract",
);

if (errors.length) {
  console.error(["Product contract check failed:", ...errors.map((error) => `- ${error}`)].join("\n"));
  process.exit(1);
}

console.log(`Product contract ${contract.version} matches site pricing, extra barber price, trial, cancellation and onboarding policy.`);
