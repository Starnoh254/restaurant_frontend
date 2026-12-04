import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ServiceWorkerRegistration } from "@/components/pwa/service-worker-registration";
import { Providers } from "./providers";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  // Pages set `title: "Items"` and the template renders "Items · Restaurant".
  title: { default: "Restaurant", template: "%s · Restaurant" },
  description: "Restaurant inventory, production and POS back office",
  // Internal staff tool: keep it out of search engines.
  robots: { index: false, follow: false },
  // iOS doesn't read most of the manifest. These become the apple-mobile-web-app-* meta tags that
  // make "Add to Home Screen" open full-screen with the right name.
  appleWebApp: { capable: true, title: "Restaurant", statusBarStyle: "black" },
};

/** Colours the browser UI / installed app's title bar to match the dark top bar (--sidebar). */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#1c1917" },
    { media: "(prefers-color-scheme: dark)", color: "#111010" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <Providers>{children}</Providers>
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
