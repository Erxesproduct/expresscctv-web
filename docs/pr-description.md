Express CCTV's storefront now has separate Home (`/`), catalog (`/products`), and product-detail (`/products/:id`) pages. Category, discount, and search links support direct access, refresh, and browser history. The compact header adds a working Home link and shortcuts to cameras, accessories, access control, and discounts.

Home now features real discounted products with original prices verified against the old store, a broadcast strip, announcement cards, and a subtle textured background. The repetitive four-column benefits strip is removed. All 64 catalog records, search/filter/sort, comparison, persisted cart, and checkout review remain available. Configurable products retain their real source variant selector.

QPay remains disabled; no order or receipt is fabricated and delivery fees remain unconfirmed until merchant configuration is supplied. No erxes admin configuration or import was performed. See `docs/manual-steps.md` for those tasks.

Validation: lint, TypeScript, production build, three catalog checks, and 29 passing desktop/mobile browser checks covering routes, direct product links, refresh/history, Home navigation, verified discounts, header size, cart, comparison, and checkout behavior. One mobile-only case is excluded on desktop. Vercel's direct deployments use the clean committed checkout because the account has no GitHub Login Connection.
