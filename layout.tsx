import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AutoForge — Internal Automation",
  description: "Automate tasks across company-connected tools via API keys and OAuth",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
