# Express CCTV

Responsive Mongolian storefront built with React, TypeScript, Vite, Lucide icons, and locally bundled Manrope fonts. Search, category/brand filtering, price sorting, product details, comparison, and a persisted cart work without a backend.

Home (`/`), the catalog (`/products`), and product details (`/products/:id`) have separate pages. Category, sale, and search URLs support direct links, refresh, and browser history. The compact header includes a working Home link and category shortcuts. Home includes four verified discounted picks, a link to all five sale products, and announcement cards; original prices come from the old store, rather than invented markdowns. The former four-column benefits strip has been removed. Vercel rewrites support direct product links.

About us (`/about`) is linked from the header, mobile menu, footer, and homepage history panel. The company's 2015 start is emphasized with a high-contrast date panel; the source website's 2023 expansion is described on the history page. The redundant news strip and header phone/advice block are removed. A charcoal-and-red hero and visible grid background replace the sparse pale presentation.

## Development

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

## Catalog provenance

`src/data/catalog.json` is a sanitized snapshot of all 64 public products at <https://expresscctv.mn/products>. `npm run import:catalog` refreshes the snapshot and downloads the store's product images into `public/assets`. Import validates IDs and prices and fails on duplicate IDs, incomplete pagination, or missing images. It writes no erxes data and retains no public-page account/session configuration.

Prices, brand names, product options, categories, and published availability come from the old website. Owner review and a supported inventory feed are required before taking orders. Configurable products link to their original variant selector instead of assigning an invented variant price. Images for home, retail, and office solution cards are illustrative Unsplash photographs; those cards do not claim completed customer projects. Contact details and the 2015 company history come from the old site's Contact and About pages.

No erxes tenant, QPay merchant integration, eBarimt service, or delivery zone tariff has been supplied. Account administration and the live payment/receipt acceptance test remain manual work; see `docs/manual-steps.md`.

## Deployment

Vercel settings: framework **Vite**, build command **npm run build**, output directory **dist**, Node **22.x**. No secrets are needed for this read-only catalog and local cart. Never add GitHub, Vercel, merchant, or erxes credentials to frontend environment variables.
