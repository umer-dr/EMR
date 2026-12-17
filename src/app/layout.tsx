import type { Metadata } from "next";
import { Space_Grotesk, Sora } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import { AstronautAssistant } from "@/components/chat/astronaut-assistant";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { brand } from "@/lib/content/brand";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
});

const body = Sora({
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://127.0.0.1:3000",
  ),
  title: {
    default: `${brand.person.name} | ${brand.company.name}`,
    template: `%s | ${brand.company.name}`,
  },
  description:
    "AI-powered personal portfolio, MedTech innovation platform, and automated digital agency for Muhammad Umar and Astronaut Solutions.",
  openGraph: {
    title: `${brand.person.name} | ${brand.company.name}`,
    description: brand.person.heroSupport,
    url: brand.company.url,
    siteName: brand.company.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${brand.person.name} | ${brand.company.name}`,
    description: brand.person.heroSupport,
  },
  robots: { index: true, follow: true },
  icons: {
    icon: "/favicon.svg",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: brand.person.name,
  jobTitle: brand.person.roles.join(", "),
  url: brand.company.url,
  worksFor: {
    "@type": "Organization",
    name: brand.company.name,
    url: brand.company.url,
    description: brand.company.positioning,
  },
  description: brand.person.vision,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} data-theme="dark">
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ThemeProvider>
          <SmoothScroll>
            <SiteHeader />
            <main className="min-h-[70vh]">{children}</main>
            <SiteFooter />
            <AstronautAssistant />
          </SmoothScroll>
        </ThemeProvider>
      </body>
    </html>
  );
}
