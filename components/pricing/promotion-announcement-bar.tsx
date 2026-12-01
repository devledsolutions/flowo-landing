"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import type { PricingAnnouncement } from "@/lib/live-pricing";

const HEIGHT_VAR = "--announcement-bar-height";

/** "Restam 12 vagas." / "Resta 1 vaga." Null when the API sends no number. */
export function placesLeftText(placesLeft: number | null): string | null {
  if (placesLeft === null || placesLeft <= 0) return null;
  return placesLeft === 1 ? "Resta 1 vaga." : `Restam ${placesLeft} vagas.`;
}

/**
 * Slim bar above the fixed navigation. It publishes its measured height in
 * `--announcement-bar-height`, which the fixed headers and the body offset use.
 * The layout sets an estimate before hydration so the first paint is stable.
 */
export function PromotionAnnouncementBar({ announcement }: { announcement: PricingAnnouncement }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const places = placesLeftText(announcement.placesLeft);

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
    <Link
      ref={ref}
      href="/precos"
      data-promotion-bar="true"
      className="fixed inset-x-0 top-0 z-[60] flex min-h-9 items-center justify-center bg-ink px-4 py-1.5 text-center text-caption font-medium leading-snug text-cream underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-cream"
    >
      <span>
        {announcement.label}: {announcement.summary} por mês.
        {places ? ` ${places}` : ""}
      </span>
    </Link>
  );
}
