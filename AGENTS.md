# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a Node.js/Express POS, inventory, GST invoicing, and Khata ledger app. `server.js` mounts the API and serves the browser app. Keep HTTP handlers in `routes/`, business rules in `lib/`, and shared shop, tax, coupon, and inventory settings in `config.js`. Browser assets live in `public/` (`index.html`, `js/`, and `css/`). `data/db.json` is the file-backed store; `docs/architecture.svg` maps the main modules and order flow. There is currently no test directory.

## Build, Test, and Development Commands

- `npm start` runs the local server at `http://localhost:3000` (or the `PORT` environment value).
- `npm test` is a placeholder that exits with an error; no automated test suite is configured.
- There is no build, lint, or format script in `package.json`.

## Coding Style & Naming Conventions

Match the existing CommonJS JavaScript style: two-space indentation, `var`, single-quoted strings, semicolons, and callback-based Express handlers. Use lowercase filenames such as `lib/pricing.js`; export library operations as named functions (`computeTotals`, `recordSettlement`). Keep route handlers focused on request validation and orchestration, with reusable calculations in `lib/`. Preserve the API's existing JSON response shapes unless a change requires updating its callers in `public/js/app.js`.

## Testing Guidelines

No test framework or coverage target is configured. For changes, manually verify the affected API and UI path; for pricing, GST, coupon, stock, or Khata changes, check both normal and boundary cases. Add automated tests when introducing a test framework, and document the command needed to run them.

## Commit & Pull Request Guidelines

Recent history uses short, descriptive, sentence-case summaries (for example, `support hsn gst slabs and coupon maxDiscount caps`). Follow that pattern and describe the user-visible change. Pull requests should explain behavior changes, list affected routes/modules, include verification steps, and add screenshots for visible UI changes. Call out any data migration or change to stored order totals.

## Data & Configuration Safety

`data/db.json` contains mutable shop records and is rewritten by the app. Do not use real customer data in examples or commits; preserve a backup before any manual data migration. Keep secrets out of source control: `config.js` currently contains an admin key, so deployments should supply sensitive configuration securely and review export access.
