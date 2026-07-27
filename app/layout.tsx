import type { Metadata } from "next";
import "./globals.css";
import { SessionProvider } from "@/components/SessionProvider";
import { Shell } from "@/components/Shell";

// Note: next/font/google is intentionally avoided so the build never depends on
// reaching fonts.googleapis.com at build time (fails in network-restricted
// environments like sandboxes/CI). Optional: swap in next/font/google for
// "Source Serif 4" / "IBM Plex Sans" / "IBM Plex Mono" once deployed if you want
// the exact type pairing from the design brief instead of the system fallback.

export const metadata: Metadata = {
  title: "Ledger | Tax Platform",
  description: "Case study prototype: an AI-powered tax platform for clients and CPAs.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-body bg-ledger-paper text-ledger-ink antialiased">
        <SessionProvider>
          <Shell>{children}</Shell>
        </SessionProvider>
      </body>
    </html>
  );
}
