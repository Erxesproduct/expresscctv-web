# Manual steps — Express CCTV

Owner: Gan-Ochir. Requested date: 2026-12-03.

## [1.1] Catalog review and erxes import

Website work: imported all 64 public catalog records and their images from expresscctv.mn into the storefront snapshot. This is not an import into erxes or an approved merchant price file.

Admin paths: Settings → Products (`/settings/products`); Settings → Products → Categories (`/settings/products/categories`). Paths are based on the supplied erxes source; confirm actual tenant version and permissions.

1. Provide the existing environment variable names for the tenant URL and credentials, with values securely configured. None were supplied in the task.
2. Obtain Gan-Ochir's approval of catalog prices, category hierarchy, variant prices, tax treatment, and inventory. The source snapshot timestamp is recorded in `src/data/catalog.json`.
3. Use the actual tenant's import template. Create categories before products, map stable product IDs/codes, import a sample, then import the approved remainder. Reconcile input/accepted/rejected counts and prevent duplicates on retry.
4. Connect an authenticated server-side catalog/inventory integration if required. Never expose an erxes key through the Vite client bundle.

Status: storefront snapshot done; approved erxes import manual and unperformed.

## [1.2] QPay merchant setup

Admin: Payment → Payment methods → Add/Edit → QPay (`/payment/settings/methods`); Payment → Invoices (`/payment/invoices`).

1. Configure the Express CCTV merchant-issued credentials in the protected tenant controls. Confirm merchant, environment, settlement account, invoice code, and supported callback settings.
2. Associate the payment method with the intended store/POS. Implement the actual storefront integration on a server after receiving its supported contract and secure credentials: calculate totals from authoritative prices, create an invoice idempotently, validate the provider's paid state server-side, and prevent duplicate fulfillment.
3. Verify unpaid, expired, failed, and repeated callback behavior in the supported merchant test environment. Save invoice references and results without secrets.

The checkout review deliberately disables QPay and states that no order or payment is created. There is no fake QR, client-side paid switch, or embedded merchant credential.

Status: manual, unperformed. GitHub/Vercel tokens do not provide merchant or erxes access.

## [1.3] eBarimt setup

Admin: Mongolian → eBarimt (`/mongolian/settings/ebarimt`); Mongolian → Put response (`/mongolian/put-response`).

1. Confirm merchant tax registration, branch/district, product tax classification, POS mapping, and the supported receipt service/PosAPI connection.
2. Configure tenant controls with approved merchant details. PosAPI installation, printer/hardware setup, and operator training remain operational work.
3. Use server-confirmed paid orders and the receipt provider's actual acceptance response. Do not equate checkout completion with receipt issuance. Verify idempotent retry behavior, totals/tax reconciliation, and any cancellation/refund procedure.
4. Record the test order, invoice, and accepted receipt references without credentials or customer information.

The checkout states that no receipt exists; it does not fabricate a receipt number, QR, tax calculation, or successful acceptance state.

Status: manual, unperformed. Merchant/tenant/receipt service configuration is absent.

## [1.4] Delivery zones, fees, and order statuses

Admin entry: Sales → POS settings → selected POS → Delivery (`/sales/settings/pos`). Pipeline/stage entry: Sales → Deals settings (`/sales/settings/deals`).

1. Obtain approved zone boundaries, excluded addresses, fees, free-delivery thresholds, pickup availability/location, and cancellation/refund policy from Gan-Ochir.
2. Verify actual tenant/storefront controls. The supplied erxes Delivery form exposes pipeline/stage, map field, assignees/watchers, and a product reference; it does not demonstrate a geographic zone/fee rules engine. Implement unsupported rules only after the actual backend contract and policy are supplied.
3. Configure the approved order stages and transition rules through admin controls. Server-confirmed payment must precede fulfillment. Define the behavior for cancelled, failed, refunded, and repeated events.
4. Test addresses inside every zone, boundaries, excluded areas, pickup, and values on both sides of fee thresholds. Record fee and stage results against the approved policy.

The website shows the existing store's published 24–72-hour delivery window, and lets customers review delivery versus pickup. It does not invent zone fees, claim pickup has been booked, or add an unknown delivery fee as zero. The subtotal is explicitly a preliminary merchandise amount.

Status: manual, unperformed. Published delivery text is migrated; fees, zones, and tenant stages await approval/configuration.

## [1.5] Cart-to-receipt acceptance test

Customer path: storefront → product → cart → checkout → QPay → confirmation/receipt.

Admin verification: Payment → Invoices (`/payment/invoices`); Sales → POS (`/sales/pos`); Mongolian → Put response (`/mongolian/put-response`).

1. Complete tasks 1.1–1.4 in the actual tenant and connect the authoritative order/payment/inventory services.
2. Record an approved test SKU, quantity, subtotal, delivery charge, tax treatment, and expected total. Use the merchant-supported test environment when available.
3. Complete payment and confirm the order/invoice/receipt references, stock changes, and intended delivery stage. Verify receipt acceptance and reconcile all totals.
4. Verify unpaid/expired payments do not fulfill an order, and refreshes/repeated callbacks/retries do not duplicate orders or receipts. Use supported refund/cleanup procedures while preserving audit history.

Local verification: three catalog integrity tests pass. Thirty-one desktop/mobile browser tests pass, with one mobile-only case excluded on desktop. Browser checks cover separate Home/catalog/product/About us routes, direct links and refresh/history, compact header and category shortcuts, verified sale prices, loaded images and overflow, search/reset, category/brand/availability filters, sorting, cart persistence/quantity/removal, variant-price gating, comparison, malformed local storage, mobile navigation, and cart-to-review behavior. The review test verifies disabled QPay, no issued receipt, unconfirmed delivery fees, and no payment/order mutations. This is not a successful paid order or fiscal receipt test.

Status: blocked for live cart-to-receipt acceptance by missing erxes and merchant integration. Frontend interactions are verified.

## Vercel Git connection

The Vercel account rejected repository linking with: “You need to add a Login Connection to your GitHub account first.” GitHub and Vercel are published separately. Direct deployments use files from the clean committed checkout and record the GitHub head SHA as deployment metadata.

Manual path: Vercel → Account Settings → Authentication → Login Connections → GitHub; then Project → Settings → Git → Connect Git Repository → `Erxesproduct/expresscctv-web`. Labels may vary with account version. This is needed for automatic future deployments on push; it does not prevent the direct preview/production deployment.
