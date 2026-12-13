# Mr. Nice

UK e-commerce for household appliances and consumer electronics, sold at the supplier's list price with zero markup, zero fees and zero-commission finance. Mr. Nice's margin comes only from a trade discount off the list price.

This is an **MVP scaffold**. Products, prices, the lender and the supplier are all mocks. Nothing is ordered, charged or credit-checked.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # business-rule tests
npm run build
```

Deploys to Vercel with no configuration.

## Business rules in code

| Rule | Where it lives |
| --- | --- |
| Customer always pays the list price, no fees | `src/lib/pricing/customerPrice.ts` (the only function that sets a customer price) |
| Supplier cost = list − 10% | `src/lib/supplier` |
| Lender settlement is cash, not revenue; its fee is our cost | `src/lib/ledger` (`assertLedgerInvariants` runs on every order) |
| Stock is only bought after payment is approved | `src/lib/orders` (state machine `TRANSITIONS`) |
| Products with a stale price can't be bought (24 h) | `src/lib/catalogue` (`isPriceFresh`) |
| Prices from the browser are ignored | `src/app/api/checkout/route.ts` re-prices on the server |

All money is integer pence. Rates are basis points in `src/lib/config.ts`.

## Pages

- `/`: catalogue with category filter
- `/product/[sku]`: product page
- `/basket`, `/checkout`: demo checkout with finance or card. Last name `Decline` or `Refer` shows the other finance outcomes.
- `/how-it-works`: customer-facing pricing explanation
- `/admin/economics`: unit economics calculator (VAT, lender fee, returns, break-even fee)

## Placeholders to replace

| Placeholder | Replace with |
| --- | --- |
| `catalogue/mockFeed.ts` (invented brands and prices) | A sanctioned supplier price feed, synced by Vercel Cron into Postgres. Do not scrape retailer websites. |
| `MockFinanceProvider` | The finance partner's API or hosted application and its webhooks |
| `MockSupplier` | Supplier ordering (email or API) and delivery tracking |
| `FINANCE_MERCHANT_FEE_BPS` (default 300), `CARD_FEE_BPS` (default 150) | The real rate cards, set as environment variables |
| Order economics returned to the browser on checkout | Admin-only storage and views; the demo shows it for transparency |

The supplier's name and branding are intentionally not used anywhere until written consent is in place.
