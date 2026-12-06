import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Bebas_Neue, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { DemoProvider } from "@/components/demo-provider";
import { SakugaScripts } from "@/components/sakuga/scripts";
import { ToastProvider } from "@/components/sakuga/toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const bebasNeue = Bebas_Neue({
  variable: "--font-bebas",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CineVerseX — One Library. Three Friends. Endless Stories.",
    template: "%s · CineVerseX",
  },
  description:
    "A private film and television library for Lucifer, Arpan and Kingsuk. Track what you watch, rate what you love, and settle movie night with a vote.",
  applicationName: "CineVerseX",
  keywords: ["movie tracker", "TV tracker", "private film club", "watchlist"],
};

export const viewport: Viewport = {
  themeColor: "#0a0910",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${bebasNeue.variable} ${instrumentSerif.variable} h-full`}
    >
      <body className="min-h-full">
        <DemoProvider>
          <ToastProvider>{children}</ToastProvider>
        </DemoProvider>
        <SakugaScripts />
      </body>
    </html>
  );
}
