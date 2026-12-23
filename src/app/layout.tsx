import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProviders } from "@/core/providers/AppProviders";

export const viewport: Viewport = {
  themeColor: "#E11D48",
};

export const metadata: Metadata = {
  title: "D20 — Mesa Digital de RPG",
  description:
    "Plataforma modular e minimalista de RPG local-first para mesas presenciais híbridas.",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "D20",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="antialiased min-h-screen">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
