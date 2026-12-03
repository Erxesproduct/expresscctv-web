import fs from "node:fs/promises";
import path from "node:path";

const origin = "https://expresscctv.mn";
const destination = new URL("../src/data/", import.meta.url);
const assets = new URL("../public/assets/", import.meta.url);
await fs.mkdir(destination, { recursive: true });
await fs.mkdir(assets, { recursive: true });
function pageData(html) {
  const raw = html.match(
    /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/,
  )?.[1];
  if (!raw) throw new Error("Public catalog format changed; import aborted.");
  return JSON.parse(raw).props.pageProps;
}
async function getPage(page) {
  const response = await fetch(`${origin}/products?page=${page}`);
  if (!response.ok) throw new Error(`Catalog page ${page}: ${response.status}`);
  return pageData(await response.text());
}
const first = await getPage(1);
const rows = [...first.products];
for (let page = 2; rows.length < Number(first.totalCount); page++) {
  if (page > 20) throw new Error("Unexpected catalog pagination.");
  const data = await getPage(page);
  if (!data.products.length) throw new Error("Catalog pagination ended early.");
  rows.push(...data.products);
}
const ids = new Set();
const brands = new Map(first.brands.map((item) => [item.id, item.name]));
const products = [];
for (const row of rows) {
  if (ids.has(row.id))
    throw new Error(`Duplicate product ${row.id}; import aborted.`);
  ids.add(row.id);
  const price = Number(row.sale_price || row.price);
  if (!row.name || !Number.isFinite(price) || price < 0)
    throw new Error(`Invalid product ${row.id}.`);
  const images =
    typeof row.images === "string"
      ? JSON.parse(row.images || "[]")
      : row.images;
  const image = images?.[0]?.url || row.image;
  let localImage = "/express-cctv-camera.jpg";
  if (image) {
    const url = new URL(image);
    if (url.hostname !== "cdn.zochil.shop")
      throw new Error("Unexpected image host.");
    const filename = `${row.id}${path.extname(url.pathname) || ".jpg"}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Image ${row.id}: ${response.status}`);
    await fs.writeFile(
      new URL(filename, assets),
      Buffer.from(await response.arrayBuffer()),
    );
    localImage = `/assets/${filename}`;
  }
  products.push({
    id: String(row.id),
    name: row.name.trim(),
    price,
    originalPrice:
      row.sale_price && Number(row.price) > price ? Number(row.price) : null,
    categoryIds: row.category_ids || row.categories || [row.category_id],
    brand: brands.get(row.brand_id) || "Express CCTV",
    image: localImage,
    featured: Boolean(row.featured),
    available: row.has_inventory ? Number(row.total_stock) > 0 : true,
    options: (row.all_options || []).map((option) => ({
      title: option.title,
      values: option.values,
    })),
    sourceUrl: `${origin}/products/${row.category_id}/${row.id}`,
    description: (row.short_description || "").replace(/<[^>]*>/g, " ").trim(),
  });
}
function category(item) {
  return {
    id: item.id,
    name: item.name,
    children: (item.children || []).map(category),
  };
}
const capturedAt = new Date().toISOString();
const catalog = {
  source: `${origin}/products`,
  capturedAt,
  discountSource: `${origin}/saled-products`,
  discountCapturedAt: capturedAt,
  approval: "public-site-snapshot-awaiting-owner-review",
  currency: "MNT",
  count: products.length,
  categories: first.categories.map(category),
  products,
};
await fs.writeFile(
  new URL("catalog.json", destination),
  JSON.stringify(catalog, null, 2) + "\n",
);
console.log(
  `Imported ${products.length} public product records and local images. No tenant data was changed.`,
);
