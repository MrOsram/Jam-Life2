import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./visual-audit.css";
import "./responsive.css";
import "./discovery.css";
import { AuthProvider } from "@/lib/auth";
import { JamProvider } from "@/lib/state";
import { CommerceProvider } from "@/lib/commerce";
import Header from "@/components/header";
import Footer from "@/components/footer";
import BottomNav from "@/components/bottom-nav";
import FloatingCart from "@/components/floating-cart";
import BodySync from "@/components/body-sync";
import NetworkStatus from "@/components/network-status";
import ServiceWorkerRegistration from "./service-worker-registration";
import { NowProvider } from "@/lib/clock";
import { ThemeProvider, themeInitScript } from "@/lib/theme";
import { ShellProvider } from "@/components/shell";

/* The request boundary owns the clock snapshot used for opening hours. Without
   it a statically rendered layout would bake a build-time timestamp into
   availability labels. */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "جم لایف | بازار آنلاین کسب‌وکارهای شهر جم",
  description:
    "جم لایف؛ فروشگاه‌ها، رستوران‌ها و کسب‌وکارهای شهر جم در یک‌جا. سفارش آنلاین، تحویل حضوری یا ارسال به محل، و منوی دیجیتال با QR برای کسب‌وکارها.",
  manifest: "/manifest.json",
  icons: { icon: "/favicon.svg", apple: "/icon-192.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#0E1512" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" data-theme="light" className="ui6" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/Vazirmatn-400.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <NetworkStatus />
        <ServiceWorkerRegistration />
        <a className="skip-link" href="#app">رفتن به محتوای اصلی</a>
        <noscript>
          <p style={{ padding: 24, textAlign: "center", fontFamily: "var(--font)" }}>
            برای استفاده از جم لایف، جاوا اسکریپت مرورگر را فعال کنید.
          </p>
        </noscript>
        <NowProvider initialNowMs={Date.now()}>
        <ThemeProvider>
        <AuthProvider>
          <JamProvider>
            <CommerceProvider>
              <ShellProvider>
                <BodySync />
                <Header />
                <main id="app" tabIndex={-1}>
                  {children}
                </main>
                <Footer />
                <BottomNav />
                <FloatingCart />
              </ShellProvider>
            </CommerceProvider>
          </JamProvider>
        </AuthProvider>
        </ThemeProvider>
        </NowProvider>
      </body>
    </html>
  );
}
