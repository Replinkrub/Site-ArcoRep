import type { Metadata } from "next";
import { siteOrigin } from "@/lib/seo";
import { ContactOriginTracker } from "@/components/contact-origin-tracker";
import "./globals.css";
import "./site-polish.css";
import "./home-v2.css";
import "./arco-updates.css";
import "./editorial.css";
import "./mobile.css";
import "./commerce.css";
import "./presence.css";
import "./catalogos/catalog.css";
import "./discovery.css";
import "./cantagallo.css";
import "./buying-paths.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "ARCO Representações",
    title: "ARCO Representações | Seção churrasco no varejo",
    description: "Conheça as marcas da ARCO e encontre produtos, catálogos e atendimento para a seção de churrasco da sua loja em Pernambuco.",
    images: [{ url: "/category-execution.webp", width: 1600, height: 900, alt: "Exposição de produtos para churrasco em loja" }],
  },
  title: "ARCO Representações | Especialistas na seção churrasco",
  description:
    "Representação comercial em Pernambuco desde 2018. Alimentos, acessórios e equipamentos para churrasco, com orientação de mix e apoio na reposição.",
  icons: {
    icon: [
      { url: "/arco-logo-icon-32.png", type: "image/png", sizes: "32x32" },
      { url: "/arco-logo-icon-16.png", type: "image/png", sizes: "16x16" },
      { url: "/arco-logo-icon.png", type: "image/png", sizes: "256x256" },
      { url: "/arco-logo-icon.ico", type: "image/x-icon", sizes: "16x16 32x32 48x48 64x64 256x256" },
    ],
    shortcut: "/arco-logo-icon.ico",
    apple: "/arco-logo-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body><ContactOriginTracker />{children}</body>
    </html>
  );
}
