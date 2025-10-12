import { ThemeProvider } from "@/components/providers/theme";
import { Toaster } from "@/components/ui/sonner";
import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import "./globals.css";
import { app } from "@/shared/constants/app";
import { InstallPrompt } from "@/components/install-prompt";
import { ClientOnly } from "@/components/client-only";

export const metadata: Metadata = {
  title: {
    default: app.name,
    template: `%s | ${app.name}`,
    absolute: app.name,
  },
  manifest: "/site.webmanifest",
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
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`antialiased pb-20 sm:pb-0 ${font.className}`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <NuqsAdapter>
            <NextTopLoader />
            <Toaster richColors />
            <ClientOnly>
              <InstallPrompt />
            </ClientOnly>
            {children}
          </NuqsAdapter>
        </ThemeProvider>
      </body>
    </html>
  );
}
