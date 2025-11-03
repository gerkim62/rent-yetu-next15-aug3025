import { ThemeProvider } from "@/components/providers/theme";
import { Toaster } from "@/components/ui/sonner";
import { app } from "@/shared/constants/app";
import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import "./globals.css";
import { Suspense } from "react";
import SplashScreen from "@/components/splash-screen";
import { env } from "@/env";
import {
  safeJsonLd,
  getOrganizationSchema,
  getWebApplicationSchema,
} from "@/lib/structured-data";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafaf9" },
    { media: "(prefers-color-scheme: dark)", color: "#1e293b" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_APP_URL),

  title: {
    default: `${app.name} | ${app.short_description}`,
    template: `%s | ${app.name}`,
  },

  description: app.description,

  keywords: [
    "rental management",
    "property management",
    "tenant management",
    "landlord software",
    "rent collection",
    "property tracking",
    "maintenance requests",
    "rental payments",
    "RentYetu",
    "Kenya property management",
    "real estate software",
    "lease management",
  ],

  authors: [{ name: "RentYetu Team" }],
  creator: "RentYetu",
  publisher: "RentYetu",
  applicationName: app.name,

  referrer: "origin-when-cross-origin",

  manifest: "/site.webmanifest",

  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/apple-touch-icon.png",
  },

  openGraph: {
    type: "website",
    locale: "en_US",
    url: env.NEXT_PUBLIC_APP_URL,
    siteName: app.name,
    title: `${app.name} | ${app.short_description}`,
    description: app.description,
    images: [
      {
        url: `${env.NEXT_PUBLIC_APP_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: `${app.name} - ${app.short_description}`,
        type: "image/png",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: `${app.name} | ${app.short_description}`,
    description: app.description,
    images: [`${env.NEXT_PUBLIC_APP_URL}/twitter-image`],
    creator: "@rentyetu",
    site: "@rentyetu",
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

  verification: {
    // Add your verification codes from Google Search Console, Bing, etc.
    // google: "your-google-verification-code",
  },
};

const font = Nunito({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationSchema = getOrganizationSchema();
  const webAppSchema = getWebApplicationSchema();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLd(organizationSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLd(webAppSchema),
          }}
        />
      </head>
      <body className={`antialiased pb-20 sm:pb-0 ${font.className}`}>
        <Suspense fallback={
          <div className="min-h-screen bg-background flex items-center justify-center">
            <SplashScreen />
          </div>
        }>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <NuqsAdapter>
              <NextTopLoader />
              <Toaster richColors />
             
              {children}
            </NuqsAdapter>
          </ThemeProvider>
        </Suspense>
      </body>
    </html>
  );
}
