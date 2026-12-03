Express CCTV's existing website has been rebuilt as a responsive Mongolian storefront using its 64 public product records, categories, prices, and local product images. The new interface adds search, brand/category/availability filters, price sorting, product details, comparison, a persistent cart, and checkout review.

Configurable products link to the original variant selector. QPay stays disabled, no receipt is fabricated, and delivery fees remain unconfirmed until the merchant supplies its actual configuration. The public catalog snapshot still requires owner review; no erxes import or admin configuration has been performed. See `docs/manual-steps.md` for all five tasks and actual tenant paths.

Validation: lint, TypeScript, production build, two catalog checks, and 17 desktop/mobile browser tests. One mobile-only test is excluded on desktop. A live paid order and accepted eBarimt receipt remain blocked by missing tenant/merchant services.

Vercel is deployed directly from the clean committed checkout because the account has no GitHub Login Connection. The deployment metadata records the exact GitHub head; automatic deployment on future pushes requires connecting the repository in Vercel settings.
