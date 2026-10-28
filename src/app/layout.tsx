import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Instrument_Serif, IBM_Plex_Mono, Inter, Lora, Roboto } from "next/font/google";
import "./globals.css";
import { RegisterSW } from "@/components/pwa/RegisterSW";
import { WhatsAppFloat } from "@/components/support/WhatsAppButton";
import { InstallBanner } from "@/components/pwa/InstallBanner";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_URL } from "@/lib/site";
import { googleSiteVerification, rootSeo } from "@/lib/seo";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument", display: "swap" });
// Polices des modèles de CV (chargées à la demande, pas de préchargement global).
const inter = Inter({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-inter", display: "swap", preload: false });
const lora = Lora({ subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], variable: "--font-lora", display: "swap", preload: false });
const roboto = Roboto({ subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], variable: "--font-roboto", display: "swap", preload: false });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: rootSeo.defaultTitle,
  description: rootSeo.defaultDescription,
  applicationName: rootSeo.siteName,
  appleWebApp: { capable: true, title: rootSeo.siteName, statusBarStyle: "default" },
  icons: { icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }], apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }] },
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: "website",
    locale: rootSeo.locale,
    url: SITE_URL,
    siteName: rootSeo.siteName,
    title: rootSeo.defaultTitle,
    description: rootSeo.defaultDescription,
  },
  twitter: {
    card: "summary",
    title: rootSeo.defaultTitle,
    description: rootSeo.defaultDescription,
  },
  robots: { index: true, follow: true },
  verification: googleSiteVerification(),
};

export const viewport: Viewport = { themeColor: "#6236E8", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${jakarta.variable} ${instrument.variable} ${plexMono.variable} ${inter.variable} ${lora.variable} ${roboto.variable}`}>
      <head>
        {/* Capture précoce de l'invite d'installation (avant l'hydratation de React). */}
        <script dangerouslySetInnerHTML={{ __html: "window.__cvafriBip=null;addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__cvafriBip=e;});" }} />
        <JsonLd />
      </head>
      <body className="font-sans">
        {children}
        <WhatsAppFloat />
        <RegisterSW />
        <InstallBanner />
      </body>
    </html>
  );
}
