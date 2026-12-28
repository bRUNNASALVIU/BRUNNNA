import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Meu Assessor Financeiro",
  description: "Seu painel de organização financeira."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
