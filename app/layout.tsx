import type { Metadata } from "next";
import "../styles/globals.css";

export const metadata: Metadata = {
  title: "Finance Dash · Terminal",
  description: "Bolsa, câmbio, juros, macro e notícias em uma única tela.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">{children}</body>
    </html>
  );
}
