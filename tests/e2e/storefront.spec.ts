import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/products");
});

test("responsive storefront loads images without overflow or console errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Бүтээгдэхүүн",
  );
  await expect(page.locator(".product-card")).toHaveCount(8);
  await page.locator("#catalog").scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      page
        .locator(".product-card img")
        .evaluateAll((images) =>
          images.every(
            (image) =>
              (image as HTMLImageElement).complete &&
              (image as HTMLImageElement).naturalWidth > 0,
          ),
        ),
    )
    .toBe(true);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});

test("search handles exact matches, no results, and reset", async ({
  page,
}) => {
  const search = page
    .getByRole("searchbox")
    .or(page.getByRole("textbox", { name: "Бүтээгдэхүүн хайх" }));
  await search.fill("4Mp engineering");
  await search.press("Enter");
  await expect(page.locator(".product-card")).toHaveCount(1);
  await expect(page.locator(".product-name")).toHaveText(
    "4Mp engineering Bullet Q4",
  );
  await search.fill("no-matching-product-000");
  await expect(
    page.getByRole("heading", { name: "Тохирох бүтээгдэхүүн олдсонгүй" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Бүх бүтээгдэхүүнийг үзэх", exact: true })
    .click();
  await expect(page.locator(".product-card")).toHaveCount(8);
});

test("category, brand, availability, and sorting combine correctly", async ({
  page,
}) => {
  await page
    .locator(".catalog-tabs")
    .getByRole("button", { name: "Хяналтын камер", exact: true })
    .click();
  await page.getByRole("button", { name: "Шүүлтүүр", exact: true }).click();
  await page.getByLabel("Брэнд", { exact: true }).selectOption("HIKVISION");
  await page
    .getByRole("checkbox", { name: "Зөвхөн бэлэн бүтээгдэхүүн" })
    .check();
  await page.getByLabel("Эрэмбэлэх", { exact: true }).selectOption("price-asc");
  await expect(page.locator(".product-card")).toHaveCount(2);
  await expect(page.locator(".product-price").first()).toHaveText("319,900 ₮");
  await expect(page.locator(".product-price").nth(1)).toHaveText("339,000 ₮");
});

test("cart persists, quantity updates subtotal, and removal empties it", async ({
  page,
}) => {
  await page
    .locator(".product-card")
    .first()
    .getByRole("button", { name: /сагсанд нэмэх/ })
    .click();
  await page.reload();
  await page
    .getByRole("button", { name: "Сагс, 1 бүтээгдэхүүн", exact: true })
    .click();
  const cart = page.getByRole("dialog", { name: "Таны сагс (1)", exact: true });
  await expect(cart.locator(".cart-summary strong")).toHaveText("319,900 ₮");
  await cart.getByRole("button", { name: /тоог нэмэх/ }).click();
  await expect(page.locator(".cart-summary strong")).toHaveText("639,800 ₮");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /устгах/ })
    .click();
  await expect(
    page.getByRole("heading", { name: "Сагс тань хоосон байна" }),
  ).toBeVisible();
});

test("configurable products require their real source variant selector", async ({
  page,
}) => {
  await page
    .locator(".product-card")
    .nth(1)
    .getByRole("button", { name: /тохиргоо үзэх/ })
    .click();
  await expect(page).toHaveURL(/\/products\/839764$/);
  const detail = page.locator(".product-page");
  await expect(
    detail.getByRole("link", { name: "Хувилбар, үнэ шалгах" }),
  ).toHaveAttribute("href", "https://expresscctv.mn/products/282128/839764");
  await expect(
    detail.getByRole("button", { name: "Сагсанд нэмэх", exact: true }),
  ).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(/\/products$/);
});

test("comparison shows selected products and can be cleared", async ({
  page,
}) => {
  await page.locator(".compare-toggle").first().click();
  await page.locator(".compare-toggle").nth(2).click();
  await page
    .locator(".compare-bar")
    .getByRole("button", { name: "Харьцуулах", exact: true })
    .click();
  await expect(page.getByRole("dialog").locator(".comparison>div")).toHaveCount(
    2,
  );
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Хаах", exact: true })
    .click();
  await page.getByRole("button", { name: "Харьцуулалтыг цэвэрлэх" }).click();
  await expect(page.locator(".compare-bar")).toHaveCount(0);
});

test("cart-to-review never fabricates payment, delivery fee, order, or receipt", async ({
  page,
}) => {
  const mutationRequests: string[] = [];
  page.on("request", (request) => {
    if (!["GET", "HEAD", "OPTIONS"].includes(request.method()))
      mutationRequests.push(request.url());
  });
  await page
    .locator(".product-card")
    .first()
    .getByRole("button", { name: /сагсанд нэмэх/ })
    .click();
  await page
    .getByRole("button", { name: "Сагс, 1 бүтээгдэхүүн", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Захиалгын тойм", exact: true })
    .click();
  const review = page.getByRole("dialog", {
    name: "Захиалгын тойм",
    exact: true,
  });
  await expect(review.locator(".checkout-subtotal strong")).toHaveText(
    "319,900 ₮",
  );
  await expect(
    review.getByRole("button", { name: "QPay төлбөр идэвхгүй" }),
  ).toBeDisabled();
  await expect(
    review.getByText("Баримт үүсээгүй", { exact: true }),
  ).toBeVisible();
  await expect(review.locator(".delivery-estimate strong")).toHaveText(
    "Баталгаажуулна",
  );
  await review.getByRole("radio", { name: /Өөрөө очиж авах/ }).check();
  await expect(review.locator(".delivery-estimate strong")).toHaveText(
    "Утсаар тохирно",
  );
  await expect(
    review.getByRole("link", { name: "Зөвлөхтэй холбогдох" }),
  ).toHaveAttribute("href", "tel:69936006");
  expect(mutationRequests).toEqual([]);
});

test("malformed persisted cart is ignored safely", async ({ page }) => {
  await page.evaluate(() =>
    localStorage.setItem(
      "express-cctv-cart-v1",
      JSON.stringify([
        { id: "840098", quantity: -3 },
        { id: "unknown", quantity: 1 },
        { id: "839764", quantity: 1 },
      ]),
    ),
  );
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Сагс, 0 бүтээгдэхүүн", exact: true }),
  ).toBeVisible();
});

test("mobile menu opens and navigates to catalog", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "Mobile navigation only");
  await page.getByRole("button", { name: "Цэс нээх" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Нэвтрэх систем", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".catalog-tabs .active")).toHaveText(
    "Нэвтрэх систем",
  );
});
