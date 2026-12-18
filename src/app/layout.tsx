import type { Metadata, Viewport } from "next";
import {
  DM_Sans,
  Geist_Mono,
  Inter,
  Lato,
  Montserrat,
  Open_Sans,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Poppins,
  Roboto,
} from "next/font/google";
import localFont from "next/font/local";
import { preconnect } from "react-dom";
import "./globals.css";

import BackendWarmup from "../components/BackendWarmup";
import ClientErrorReporter from "../components/ClientErrorReporter";
import { shareTags } from "../lib/seo";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "../lib/site";
import { API_BASE_URL } from "../constants/api";
import { TOKEN_MODE } from "../utils/sessionMode";

// Only the app's own text face (Manrope) is preloaded. Monospace is a small corner of a few
// screens, and the notification fonts below are needed only when a banner is drawn: they
// download the moment something uses them instead of competing with the first paint.
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

// Self-hosted (variable, weights 200-800, Latin + Latin Extended incl. the rupee sign). It used to be
// fetched from Google Fonts, and whenever that download failed Next silently served an Arial lookalike.
const manrope = localFont({
  src: "./fonts/Manrope.woff2",
  variable: "--font-manrope",
  weight: "200 800",
  display: "swap",
});

// Notification Studio text-tool font choices (see features/notifications/fonts.ts).
// Loaded on the root layout — the studio renders font-family from arbitrary
// JSON data via inline styles, so every option must already be on the page.
const notifInter = Inter({ variable: "--font-notif-inter", subsets: ["latin"], preload: false });
const notifPoppins = Poppins({ variable: "--font-notif-poppins", subsets: ["latin"], weight: ["300", "400", "500", "600", "700", "800", "900"], preload: false });
const notifRoboto = Roboto({ variable: "--font-notif-roboto", subsets: ["latin"], weight: ["300", "400", "500", "700", "900"], preload: false });
const notifMontserrat = Montserrat({ variable: "--font-notif-montserrat", subsets: ["latin"], preload: false });
const notifOpenSans = Open_Sans({ variable: "--font-notif-open-sans", subsets: ["latin"], preload: false });
const notifLato = Lato({ variable: "--font-notif-lato", subsets: ["latin"], weight: ["300", "400", "700", "900"], preload: false });
const notifPlayfair = Playfair_Display({ variable: "--font-notif-playfair-display", subsets: ["latin"], preload: false });
const notifDmSans = DM_Sans({ variable: "--font-notif-dm-sans", subsets: ["latin"], preload: false });
const notifPlusJakarta = Plus_Jakarta_Sans({ variable: "--font-notif-plus-jakarta-sans", subsets: ["latin"], preload: false });


export const viewport: Viewport = {
  themeColor: "#4329bb",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "CounterCircle",
    "shop chat room",
    "customer chat for shops",
    "shop notifications",
    "notifications for shops",
    "invite customers with a link",
    "new arrivals and offers alerts",
    "restock alerts",
    "local shop app",
    "shopkeeper app",
    "local business marketing",
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  // Pages that do not set their own openGraph/twitter (signed-in areas, error pages) inherit these.
  // The URL is left out on purpose: inheriting it would make every such page claim to be the home page.
  ...shareTags({ title: SITE_TITLE, description: SITE_DESCRIPTION }),
  manifest: "/site.webmanifest",
  category: "shopping",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Opens the connection to the API (DNS, TCP, TLS) while the page itself is still loading, so the first data
  // request does not pay for it. Requests with cookies and requests without them use separate connections, so
  // the hint has to match how the web app calls: with a cookie normally, without one in token mode.
  preconnect(API_BASE_URL, { crossOrigin: TOKEN_MODE ? "anonymous" : "use-credentials" });

  return (
    <html
      lang="en"
      className={`${geistMono.variable} ${manrope.variable} ${notifInter.variable} ${notifPoppins.variable} ${notifRoboto.variable} ${notifMontserrat.variable} ${notifOpenSans.variable} ${notifLato.variable} ${notifPlayfair.variable} ${notifDmSans.variable} ${notifPlusJakarta.variable} h-full antialiased`}
    >
      {/*
        Browser extensions (ColorZilla's cz-shortcut-listen, Grammarly, LastPass…)
        inject attributes onto <body> before React hydrates, which React reports
        as a hydration mismatch. This suppresses only THIS element's own
        attribute diff — mismatches inside the app still surface normally.
      */}
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <ClientErrorReporter />
        <BackendWarmup />
        {children}
      </body>
    </html>
  );
}
