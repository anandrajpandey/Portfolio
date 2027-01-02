import type { Metadata, Viewport } from "next";
import {
  Instrument_Serif,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import { getSiteUrl } from "@/lib/seo/site-url";
import "./globals.css";

const displayFont = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const sansFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const serifFont = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const monoFont = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Anand Raj Pandey — Cloud & Backend Systems Engineer",
    template: "%s — Anand Raj Pandey",
  },
  description:
    "Portfolio of Anand Raj Pandey — AWS Certified Developer Associate building cloud-native architectures, distributed backend APIs, AI-driven CI/CD tooling, and secure software.",
  keywords: [
    "Anand Raj Pandey",
    "Cloud Engineer",
    "Backend Engineer",
    "Software Engineer",
    "AWS Certified Developer Associate",
    "Terraform",
    "FastAPI",
    "Node.js",
    "Next.js",
    "Cybersecurity",
  ],
  authors: [{ name: "Anand Raj Pandey", url: siteUrl }],
  creator: "Anand Raj Pandey",
  alternates: {
    canonical: "/",
    types: {
      "text/plain": [
        { url: "/llms.txt", title: "LLMs.txt — AI-Readable Portfolio Index" },
        {
          url: "/llms-full.txt",
          title: "LLMs-Full.txt — Complete Portfolio Dossier",
        },
      ],
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "Anand Raj Pandey — Cloud & Backend Systems Engineer",
    description:
      "Cloud-native systems, distributed backend APIs, DevOps automation, and security-minded engineering.",
    url: siteUrl,
    siteName: "Anand Raj Pandey — Portfolio",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Anand Raj Pandey — Cloud & Backend Systems Engineer",
    description:
      "AWS Certified Developer Associate building cloud-native architectures, distributed backend APIs, AI-driven CI/CD tooling, and secure software.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0B",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${sansFont.variable} ${serifFont.variable} ${monoFont.variable}`}
    >
      <body className="min-h-screen bg-studio-black font-sans text-studio-paper antialiased selection:bg-studio-accent selection:text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-studio-accent focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:tracking-widest focus:text-white"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
