import type { Metadata } from "next";
import Link from "next/link";
import { BasketProvider } from "@/components/BasketProvider";
import { BasketLink } from "@/components/BasketLink";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mr. Nice: appliances at list price, no markup",
  description: "Household appliances and electronics at the high-street list price, with finance and zero fees.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        <BasketProvider>
          <div className="demo-banner">Demo site: mock products and a mock lender. No real orders, payments or credit checks.</div>
          <header className="site-header">
            <div className="container header-inner">
              <Link href="/" className="logo">
                Mr<span>.</span> Nice
              </Link>
              <nav>
                <Link href="/">Shop</Link>
                <Link href="/how-it-works">How pricing works</Link>
                <Link href="/admin/economics">Economics</Link>
                <BasketLink />
              </nav>
            </div>
          </header>
          <main className="container">{children}</main>
          <footer className="site-footer">
            <div className="container">
              <p>
                Mr. Nice charges the list price and nothing more. We take no commission from our lending partner and add no fees to
                finance. Credit is subject to status and provided by our lending partner, not by Mr. Nice.
              </p>
            </div>
          </footer>
        </BasketProvider>
      </body>
    </html>
  );
}
