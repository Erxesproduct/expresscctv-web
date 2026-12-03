import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";

const catalog = JSON.parse(
  await fs.readFile(
    new URL("../src/data/catalog.json", import.meta.url),
    "utf8",
  ),
);

test("public snapshot contains all unique source records with local images and valid prices", async () => {
  assert.equal(catalog.products.length, 64);
  assert.equal(catalog.count, catalog.products.length);
  assert.equal(
    new Set(catalog.products.map((product) => product.id)).size,
    catalog.count,
  );
  assert.equal(catalog.currency, "MNT");
  assert.equal(catalog.approval, "public-site-snapshot-awaiting-owner-review");
  for (const product of catalog.products) {
    assert.ok(product.name.length > 0);
    assert.ok(Number.isFinite(product.price) && product.price >= 0);
    assert.ok(product.image.startsWith("/assets/"));
    const image = await fs.stat(
      new URL("../public" + product.image, import.meta.url),
    );
    assert.ok(image.size > 100, `${product.id}: missing product image`);
    assert.equal(new URL(product.sourceUrl).hostname, "expresscctv.mn");
  }
});

test("snapshot retains the source variant options and published out-of-stock records", () => {
  assert.ok(
    catalog.products.some((product) =>
      product.options.some((option) => option.values.length > 1),
    ),
  );
  assert.ok(catalog.products.some((product) => !product.available));
  assert.equal(catalog.categories.length, 5);
  assert.equal(
    catalog.products.find((product) => product.id === "840098").price,
    319900,
  );
});

test("discounts retain verified source prices rather than invented markdowns", () => {
  const discounted = catalog.products.filter(
    (product) => product.originalPrice && product.originalPrice > product.price,
  );
  assert.equal(discounted.length, 5);
  assert.equal(catalog.discountSource, "https://expresscctv.mn/saled-products");
  const camera = discounted.find((product) => product.id === "795759");
  assert.equal(camera.price, 249000);
  assert.equal(camera.originalPrice, 269000);
});
