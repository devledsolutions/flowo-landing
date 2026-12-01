import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import "./globals.css"
import { SegmentProvider } from "@/providers/segment-provider"
import { LandingPostHogProvider } from "@/providers/landing-posthog-provider"
import { MetaRemarketingProvider } from "@/providers/meta-remarketing-provider"
import { PaidMediaProvider } from "@/providers/paid-media-provider"
import { CookieBanner } from "@/components/cookie-banner"
import { ConsentInitializer } from "@/components/consent-initializer"
import { WebMcpTools } from "@/components/webmcp/webmcp-tools"
import {
  SITE_URL,
  SITE_NAME,
  DEFAULT_OG_IMAGE,
  TWITTER_HANDLE,
} from "@/lib/seo"
import { PUBLIC_ENVIRONMENT } from "@/lib/environment"
import { getLivePricing } from "@/lib/live-pricing"
import { PromotionAnnouncementBar } from "@/components/pricing/promotion-announcement-bar"

const poppins = localFont({
  src: [
    { path: "../node_modules/@fontsource/poppins/files/poppins-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../node_modules/@fontsource/poppins/files/poppins-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../node_modules/@fontsource/poppins/files/poppins-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../node_modules/@fontsource/poppins/files/poppins-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-poppins",
  display: "optional",
})

const lora = localFont({
  src: [
    { path: "../node_modules/@fontsource/lora/files/lora-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../node_modules/@fontsource/lora/files/lora-latin-500-italic.woff2", weight: "500", style: "italic" },
    { path: "../node_modules/@fontsource/lora/files/lora-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../node_modules/@fontsource/lora/files/lora-latin-600-italic.woff2", weight: "600", style: "italic" },
  ],
  variable: "--font-lora",
  adjustFontFallback: "Times New Roman",
  display: "optional",
})

const DEFAULT_TITLE =
  "Flowo | IA no WhatsApp e Gestão para Barbearias"
const DEFAULT_DESCRIPTION =
  "Software de agendamento para barbearias: a IA atende no WhatsApp, agenda e confirma clientes. Organize comandas e recebimentos, com PIX e cartão integrados opcionais."

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "agendamento barbearia",
    "software para barbearia",
    "sistema barbearia",
    "sistema para barbearia",
    "whatsapp barbearia",
    "agenda barbearia",
    "gestão barbearia",
    "software barbearia",
    "recepcionista ia barbearia",
    "sistema de gestão para barbearia",
    "software de gestão para barbearias",
    "lembrete agendamento",
    "reduzir faltas barbearia",
  ],
  openGraph: {
    title: `${SITE_NAME} | Sistema de Agendamento para Barbearia via WhatsApp`,
    description:
      "A IA atende no WhatsApp, agenda e confirma clientes. Organize comandas e recebimentos, com pagamentos integrados opcionais.",
    url: SITE_URL,
    type: "website",
    locale: "pt_BR",
    siteName: SITE_NAME,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Flowo - Sistema de Agendamento para Barbearia via WhatsApp com IA",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | Sistema de Agendamento para Barbearia`,
    description:
      "Agendamento no WhatsApp com IA, lembretes, comandas e pagamentos integrados opcionais.",
    creator: TWITTER_HANDLE,
    images: [DEFAULT_OG_IMAGE],
  },
  robots: {
    index: PUBLIC_ENVIRONMENT.isPublicProduction,
    follow: PUBLIC_ENVIRONMENT.isPublicProduction,
    googleBot: {
      index: PUBLIC_ENVIRONMENT.isPublicProduction,
      follow: PUBLIC_ENVIRONMENT.isPublicProduction,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    ...(PUBLIC_ENVIRONMENT.isPublicProduction &&
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
      : {}),
    other: {
      ...(PUBLIC_ENVIRONMENT.isPublicProduction &&
      process.env.NEXT_PUBLIC_FACEBOOK_DOMAIN_VERIFICATION
        ? {
            "facebook-domain-verification":
              process.env.NEXT_PUBLIC_FACEBOOK_DOMAIN_VERIFICATION,
          }
        : {}),
      ...(PUBLIC_ENVIRONMENT.isPublicProduction &&
      process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
        ? {
            "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION,
          }
        : {}),
    },
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f8f6f2",
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const { announcement, plans } = await getLivePricing()
  return (
    <html lang="pt-BR" className={`${poppins.variable} ${lora.variable}`}>
      <head>
        {announcement && (
          <style
            dangerouslySetInnerHTML={{
              __html:
                ":root{--announcement-bar-height:3.5rem}@media(min-width:640px){:root{--announcement-bar-height:2.25rem}}body{padding-top:var(--announcement-bar-height)}",
            }}
          />
        )}
        {/* Google Consent Mode v2 - Initialize BEFORE any tracking scripts */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('consent', 'default', {
                'ad_storage': 'denied',
                'ad_user_data': 'denied',
                'ad_personalization': 'denied',
                'analytics_storage': 'denied',
                'functionality_storage': 'granted',
                'personalization_storage': 'denied',
                'security_storage': 'granted',
                'wait_for_update': 500
              });
            `,
          }}
        />
      </head>
      <body className="font-sans antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:inline-flex focus:items-center focus:rounded-full focus:bg-ink focus:px-5 focus:py-2.5 focus:text-label focus:font-medium focus:text-cream"
        >
          Pular para o conteúdo principal
        </a>
        {announcement && <PromotionAnnouncementBar announcement={announcement} />}
        <ConsentInitializer />
        <PaidMediaProvider
          googleAnalyticsId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}
          googleAdsId={process.env.NEXT_PUBLIC_GOOGLE_ADS_ID}
          googleLeadConversionLabel={
            process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_CONVERSION_LABEL
          }
          tiktokPixelId={process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID}
        >
          <MetaRemarketingProvider pixelId={process.env.NEXT_PUBLIC_META_PIXEL_ID}>
            <LandingPostHogProvider>
              <SegmentProvider writeKey={process.env.NEXT_PUBLIC_SEGMENT_WRITE_KEY}>
                {children}
                <WebMcpTools plans={plans} />
              </SegmentProvider>
            </LandingPostHogProvider>
          </MetaRemarketingProvider>
        </PaidMediaProvider>
        <CookieBanner />
      </body>
    </html>
  )
}
