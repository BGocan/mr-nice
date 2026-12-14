import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import { BasketProvider } from "@/components/BasketProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { LENDER } from "@/config/lender";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Mr. Nice: everyday appliances, honest finance", template: "%s | Mr. Nice" },
  description: "Fridges, washing machines, cookers and TVs at high-street prices, with monthly finance for real life. Zero markup.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${fraunces.variable} ${inter.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <BasketProvider>
          <div className="banner banner-illustrative" role="note">
            Demo site. {LENDER.illustrative ? "Finance rates shown are illustrative examples, subject to status. " : ""}No real orders,
            payments or credit searches.
          </div>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
        </BasketProvider>
      </body>
    </html>
  );
}
