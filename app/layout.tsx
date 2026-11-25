import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Providers } from "@/components/shared/providers";
import { publicEnv } from "@/lib/env";
import { defaultLocale } from "@/lib/i18n/locale";
import "./globals.css";

// PLACEHOLDER font until the design export names the real families (handoff §8).
const bodyFont = Geist({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.NEXT_PUBLIC_SITE_URL),
  title: { default: "Trekking & Hiking", template: "%s · Trekking & Hiking" },
  description: "Trekking and hiking tours.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang={defaultLocale.lang}
      dir={defaultLocale.dir}
      className={`${bodyFont.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col">
        <Providers dir={defaultLocale.dir}>{children}</Providers>
      </body>
    </html>
  );
}
