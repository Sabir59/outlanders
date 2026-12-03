import type { Metadata } from "next";
import { Bricolage_Grotesque, Hanken_Grotesk } from "next/font/google";
import { Providers } from "@/components/shared/providers";
import { SiteFooter } from "@/components/shared/site-footer";
import { SiteHeader } from "@/components/shared/site-header";
import { publicEnv } from "@/lib/env";
import { defaultLocale } from "@/lib/i18n/locale";
import "./globals.css";

// Families from the design (docs/app/theme.json); the variables match its cssVariable fields.
const headingFont = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], weight: ["600", "700", "800"] });
const bodyFont = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"], weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.NEXT_PUBLIC_SITE_URL),
  title: { default: "Outlanders Hiking & Trekking Club", template: "%s · Outlanders" },
  description:
    "Weekly training hikes in the Margalla Hills, one-day trips to Murree and the Galyat, and bigger treks across northern Pakistan.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-scroll-behavior: in-page links glide (globals.css), but Next jumps straight to the top on a new page.
    <html lang={defaultLocale.lang} dir={defaultLocale.dir} data-scroll-behavior="smooth" className={`${headingFont.variable} ${bodyFont.variable} h-full antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <Providers dir={defaultLocale.dir}>
          <a href="#main" className="sr-only z-overlay focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:rounded-sm focus:bg-background focus:px-4 focus:py-3 focus:text-label-md">
            Skip to content
          </a>
          <SiteHeader />
          <div id="main" className="flex flex-1 flex-col">
            {children}
          </div>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
