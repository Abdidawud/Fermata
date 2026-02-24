import type React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/lib/auth-provider";
import { WebSocketProvider } from "@/components/websocket-provider";
import { NotificationProvider } from "@/components/notification-provider";
import { LanguageProvider } from "@/components/language-provider";
import { AccessibilityProvider } from "@/components/accessibility-provider";
import { RegisterServiceWorker } from "./register-sw";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Fermata - Public Transportation Platform",
  description:
    "A digital public transport platform for passengers, drivers, and admins",
  themeColor: "#3b82f6",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Fermata",
  },
  generator: "v0.dev",
  icons: {
    icon: "/images/fermata-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="apple-touch-icon" href="/images/fermata-logo-192.png" />
      </head>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            <WebSocketProvider>
              <NotificationProvider>
                <LanguageProvider>
                  <AccessibilityProvider>
                    {children}
                    <Toaster />
                    <RegisterServiceWorker />
                  </AccessibilityProvider>
                </LanguageProvider>
              </NotificationProvider>
            </WebSocketProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
