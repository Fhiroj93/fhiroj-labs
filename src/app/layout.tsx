import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { WordmarkSprite } from "@/components/wordmark";
import { site } from "@/config/site";
import { themeScript } from "@/lib/theme";
import "./globals.css";

const sans = localFont({
  src: "./fonts/fan-sans.woff2",
  variable: "--font-sans",
  weight: "200 900",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "100% 125%" }],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.author.name, url: site.author.github }],
  creator: site.author.name,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: site.name, title: site.title, description: site.description, locale: "en" },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0c" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="light" className={sans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#main" className="skip">
          Skip to the page
        </a>
        <WordmarkSprite />
        {children}
      </body>
    </html>
  );
}
