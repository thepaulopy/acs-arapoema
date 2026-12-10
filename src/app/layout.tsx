import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ACS Arapoema | Encontre seu Agente Comunitário de Saúde",
  description:
    "Consulte o Agente Comunitário de Saúde (ACS) responsável pela sua rua, avenida ou setor em Arapoema - TO. Portal da Secretaria Municipal de Saúde.",
  keywords: [
    "ACS Arapoema",
    "Agente Comunitário de Saúde Arapoema",
    "Secretaria Municipal de Saúde Arapoema",
    "Saúde Arapoema TO",
    "Agente de Saúde por rua Arapoema",
  ],
  openGraph: {
    title: "ACS Arapoema | Encontre seu Agente Comunitário de Saúde",
    description:
      "Pesquise sua rua ou setor e veja o Agente Comunitário de Saúde responsável pelo seu atendimento em Arapoema - TO.",
    url: "https://acs-arapoema.vercel.app",
    siteName: "ACS Arapoema - Secretaria Municipal de Saúde",
    locale: "pt_BR",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}