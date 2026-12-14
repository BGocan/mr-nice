# Mr. Nice

UK e-commerce for everyday household appliances, sold at the supplier's list price with zero markup, zero fees and zero-commission finance for customers with bad or limited credit. Mr. Nice's only margin is a 10% trade discount off the list price.

This is a **demo**. Products, prices, the lender, the soft search and the supplier are all mocks. Nothing is ordered, charged or credit-checked.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # business-rule tests
npm run build
```

## Switches to flip when contracts are signed

| What | Where | Default |
| --- | --- | --- |
| Supplier name and branding ("Currys price" instead of "high-street price") | `NEXT_PUBLIC_SUPPLIER_BRANDING=on` env var, copy in `src/config/brand.ts`. Redeploy after changing. | Off |
| Lender: name, representative APR, APR bands, terms, deposit range, credit limits, MDR, FCA wording, illustrative banners | `src/config/lender.ts` (MDR also via `FINANCE_MERCHANT_FEE_BPS`) | 39.9% APR, 12–48 months, 0–50% deposit in 5% steps, 3% MDR, `illustrative: true` |
| Card fee | `CARD_FEE_BPS` env var | 150 (1.5%) |
| Admin password | `ADMIN_PASSWORD` env var. If unset, `/admin` returns 404. | Unset |
| Product images | `imageUrl` per SKU in the catalogue feed. Without one, a neutral illustration is shown. | Illustrations |
| Catalogue and prices | `src/lib/catalogue/mockFeed.ts` → replace with a sanctioned supplier feed. Do not scrape retailer sites. | Invented demo products |

## Business rules in code

| Rule | Where |
| --- | --- |
| Customer always pays the list price, no fees | `src/lib/pricing/customerPrice.ts` (the only function that sets a customer price) |
| Supplier cost = list − 10% | `src/lib/supplier` |
| Deposit + credit = list price; lender MDR and card fees are our costs; settlement is never revenue | `src/lib/ledger` (`assertLedgerInvariants` runs on every order) |
| Finance figures (monthly, total payable, APR, interest rate) from one engine | `src/lib/finance/quote.ts` |
| Soft-search eligibility is the lender's job; mock only | `src/lib/finance/eligibility.ts` |
| Stock is only bought after payment is approved | `src/lib/orders` (`TRANSITIONS`) |
| Prices older than 24 h can't be bought; every price shows when and how it was checked | `src/lib/catalogue` |
| Product cards never show monthly figures (FCA); representative examples live in the estimator | `src/components/ProductCard.tsx`, `FinanceEstimator.tsx` |
| Internal economics never sent to the browser | `src/app/api/checkout/route.ts` |
| `/admin` behind HTTP Basic Auth | `src/proxy.ts` |

## Pages

`/`, `/shop` (keyboard-accessible filters), `/product/[sku]` (finance estimator), `/check-eligibility` (3-step soft search), `/basket`, `/checkout` (delivery → plan → review with hard-search warning → result), `/how-we-make-money`, `/finance-explained`, `/delivery-and-returns`, `/about/regulatory`, `/admin` (economics model with MDR, delivery, returns and CAC; price-verification log).

Demo tip: the last name `Decline` or `Refer` shows the other finance outcomes.

## Design

Tokens in `src/app/globals.css`: paper `#FAF8F5`, ink `#1C2230`, forest `#1F5C4A`, clay `#A64B26`, harbour focus ring `#2B5C8A`. Fraunces headings, Inter body. All text pairs meet WCAG 2.1 AA.
