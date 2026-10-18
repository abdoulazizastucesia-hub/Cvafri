import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Instrument_Serif, IBM_Plex_Mono, Inter, Lora, Roboto } from "next/font/google";
import "./globals.css";
import { RegisterSW } from "@/components/pwa/RegisterSW";
import { WhatsAppFloat } from "@/components/support/WhatsAppButton";
import { InstallBanner } from "@/components/pwa/InstallBanner";
import { SITE_URL } from "@/lib/site";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument", display: "swap" });
// Polices des modèles de CV (chargées à la demande, pas de préchargement global).
const inter = Inter({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-inter", display: "swap", preload: false });
const lora = Lora({ subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], variable: "--font-lora", display: "swap", preload: false });
const roboto = Roboto({ subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], variable: "--font-roboto", display: "swap", preload: false });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "CVafri — Ton dossier de candidature, en un seul endroit",
  description: "CV guidé, scores ATS duals, lettres, e-mails et suivi des candidatures. Pensé pour l'Afrique francophone.",
  applicationName: "CVafri",
  appleWebApp: { capable: true, title: "CVafri", statusBarStyle: "default" },
  icons: { icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }], apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }] },
};

export const viewport: Viewport = { themeColor: "#6236E8", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${jakarta.variable} ${instrument.variable} ${plexMono.variable} ${inter.variable} ${lora.variable} ${roboto.variable}`}>
      <head>
        {/* Capture précoce de l'invite d'installation (avant l'hydratation de React). */}
        <script dangerouslySetInnerHTML={{ __html: "window.__cvafriBip=null;addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__cvafriBip=e;});" }} />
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
