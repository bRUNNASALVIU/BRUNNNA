import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Amigo",
  description: "Seu painel de organização financeira.",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
