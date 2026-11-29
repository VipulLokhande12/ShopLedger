# ShopLedger

## Stack
- Node.js app using CommonJS modules, Express 4, and body-parser 1.
- Browser UI is static HTML, CSS, and JavaScript under `public/`.
- Application records are stored in `data/db.json` through `lib/store.js`.

## Module map
- `routes/customers.js` — lists Khata customers and settlements; records settlements.
- `routes/orders.js` — lists, retrieves, places, and cancels orders.
- `routes/products.js` — lists/filter products and returns active coupons.
- `routes/reports.js` — dashboard, GST reconciliation, pricing preview, and admin export endpoints.
- `lib/coupons.js` — normalizes, validates, and calculates configured coupon discounts.
- `lib/dates.js` — formats today's date, normalizes date keys, and derives fiscal years.
- `lib/inventory.js` — finds products; calculates sellable stock; checks, deducts, releases, and summarizes inventory.
- `lib/invoice.js` — calculates invoice figures and renders printable invoice HTML.
- `lib/ledger.js` — lists customers, charges/reverses Khata orders, and records settlements.
- `lib/orders.js` — adds, finds, lists, and cancels orders.
- `lib/pricing.js` — calculates subtotals, discounts, GST, and order totals.
- `lib/reports.js` — builds dashboard summaries and GST reconciliation rows.
- `lib/store.js` — reads/writes `data/db.json` and appends audit entries.
- `lib/tax.js` — resolves configured GST rates and splits CGST/SGST.

## Commands
- Start the app: `node server.js` (the package start script is `npm start`).
- Run tests: `node --test` (no test files are currently checked in; `npm test` is a placeholder that exits with an error).

## Rules
1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket
Cannot sell the last sellable unit in stock, and cancelling an order never restores stock. Allowed files: `lib/inventory.js` and `lib/orders.js` (cancel only).
