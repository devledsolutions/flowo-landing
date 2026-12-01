"use client";

import dynamic from "next/dynamic";
import type { Plan } from "@/data/pricing-data";

const AIChatbot = dynamic(() => import("@/components/ai-chatbot"), {
  ssr: false,
});

export default function AIChatbotLazy({ plans }: { plans?: readonly Plan[] }) {
  return <AIChatbot plans={plans} />;
}
