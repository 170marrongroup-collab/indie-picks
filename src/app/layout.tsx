import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Noto_Sans_JP } from "next/font/google";
import "./globals.css";
import { AgeGate } from "@/components/AgeGate";
import { AttributionCapture } from "@/components/AttributionCapture";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

const notoSansJp = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  display: "swap",
});

import { getSiteUrl } from "@/lib/site";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "H-IT（えっちいっと）| 個人・同人作品の発見メディア",
    template: "%s | H-IT",
  },
  description:
    "H-IT（H-ITEM TREND／えっちいっと）は、個人・同人作品をランキング、新着、ジャンル、クリエイターから探せる大人向け発見メディアです。",
  applicationName: "H-IT",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: true,
    },
  },
  other: {
    rating: "adult",
    "rating-standard": "RTA-5042-1996-1400-1577-RTA",
  },
  openGraph: {
    type: "website",
    locale: "ja_JP",
    url: siteUrl,
    siteName: "H-IT | H-ITEM TREND",
    title: "H-IT（えっちいっと）| 個人・同人作品の発見メディア",
    description:
      "個人作品・同人AV・クリエイターを横断して、今見たい作品を見つける大人向け発見メディア。",
    images: [{ url: `${siteUrl}/opengraph-image.png`, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "H-IT（えっちいっと）| H-ITEM TREND",
    description: "個人作品を、もっと見つけやすく。",
    images: [`${siteUrl}/opengraph-image.png`],
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = await cookies();
  const ageOk = store.get("hit_age_ok")?.value === "1";

  return (
    <html lang="ja">
      <body className={`${notoSansJp.className}${ageOk ? "" : " ageLocked"}`}>
        <AttributionCapture />
        <Header />
        {children}
        <Footer />
        <AgeGate initiallyLocked={!ageOk} />
      </body>
    </html>
  );
}
