"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useBasket } from "./BasketProvider";

const LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/check-eligibility", label: "Check eligibility" },
  { href: "/how-we-make-money", label: "How we make money" },
  { href: "/finance-explained", label: "Finance explained" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { count } = useBasket();
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="logo" aria-label="Mr. Nice home">
          Mr<span>.</span> Nice
        </Link>
        <nav className="main-nav" aria-label="Main">
          <ul>
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={pathname.startsWith(l.href) ? "page" : undefined}>
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/basket" aria-current={pathname === "/basket" ? "page" : undefined}>
                Basket
                {count > 0 && (
                  <span className="basket-count">
                    {count}
                    <span className="visually-hidden"> items</span>
                  </span>
                )}
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
