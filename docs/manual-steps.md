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
