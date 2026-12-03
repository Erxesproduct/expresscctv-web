import { expect, test } from "@playwright/test";

test("home focuses on verified discounts and announcements with a compact header", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Хамгаалалт.Хязгааргүй.",
  );
  await expect(page.locator(".catalog-tabs, .benefits, .benefit")).toHaveCount(
    0,
  );
  await expect(page.locator(".home-broadcast")).toHaveCount(0);
  await expect(page.locator('header a[href^="tel:"]')).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Мэдээ, зарлал." }),
  ).toBeVisible();
  await expect(page.locator(".home-deals .discounted-card")).toHaveCount(4);
  await expect(page.locator(".home-deals .original-price")).toHaveCount(4);
  await expect(page.locator(".home-deals .sale-badge")).toHaveCount(4);
  const height = await page
    .locator("header")
    .evaluate((element) => element.getBoundingClientRect().height);
  expect(height).toBeLessThanOrEqual(
    testInfo.project.name === "mobile" ? 125 : 105,
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("About us is visible in the header and its history survives a direct refresh", async ({
  page,
}) => {
  await page.goto("/products");
  const about = page
    .locator("header nav")
    .getByRole("link", { name: "Бидний тухай", exact: true });
  await expect(about).toBeInViewport();
  await about.click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Бидний тухай",
  );
  await expect(page.locator(".company-year > strong")).toHaveText("2015");
  await expect(page.locator(".history-grid article")).toHaveCount(2);
  await page.reload();
  await expect(page.locator(".company-year > strong")).toHaveText("2015");
  await expect(page.locator('header a[href^="tel:"]')).toHaveCount(0);
  await page
    .locator("header nav")
    .getByRole("link", { name: "Нүүр", exact: true })
    .click();
  await expect(page.locator(".about-number > strong")).toHaveText("2015");
  await page
    .locator(".about-copy")
    .getByRole("link", { name: "Бидний тухай дэлгэрэнгүй" })
    .click();
  await expect(page).toHaveURL(/\/about$/);
});

test("header home and product shortcuts navigate between distinct pages", async ({
  page,
}) => {
  await page.goto("/");
  const navigation = page.locator("header nav");
  await navigation
    .getByRole("link", { name: "Хяналтын камер", exact: true })
    .click();
  await expect(page).toHaveURL(/\/products\?category=282128$/);
  await expect(page.locator(".catalog-tabs .active")).toHaveText(
    "Хяналтын камер",
  );
  await expect(page.locator(".hero")).toHaveCount(0);
  await navigation.getByRole("link", { name: "Нүүр", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator(".hero")).toBeVisible();
  await expect(page.locator(".catalog-tabs")).toHaveCount(0);
});

test("category URL survives refresh and browser back/forward", async ({
  page,
}) => {
  await page.goto("/products?category=282128");
  await page.reload();
  await expect(page.locator(".catalog-tabs .active")).toHaveText(
    "Хяналтын камер",
  );
  await page
    .locator(".catalog-tabs")
    .getByRole("button", { name: "Нэвтрэх систем", exact: true })
    .click();
  await expect(page).toHaveURL(/category=331384/);
  await page.goBack();
  await expect(page.locator(".catalog-tabs .active")).toHaveText(
    "Хяналтын камер",
  );
  await page.goForward();
  await expect(page.locator(".catalog-tabs .active")).toHaveText(
    "Нэвтрэх систем",
  );
});

test("discount shortcut shows five real discounts and their original prices", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .locator("header nav")
    .getByRole("link", { name: "Хямдрал", exact: true })
    .click();
  await expect(page).toHaveURL(/\/products\?sale=1$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Хямдарсан бүтээгдэхүүн",
  );
  await expect(page.locator(".discounted-card")).toHaveCount(5);
  await expect(page.locator(".original-price")).toHaveCount(5);
  await expect(page.locator(".sale-filter-banner")).toContainText(
    "5 бүтээгдэхүүн",
  );
  await page.reload();
  await expect(page.locator(".discounted-card")).toHaveCount(5);
});

test("product details have their own reloadable page and retain cart behavior", async ({
  page,
}) => {
  await page.goto("/products");
  await page
    .locator(".product-card")
    .first()
    .getByRole("link", { name: /дэлгэрэнгүй/ })
    .click();
  await expect(page).toHaveURL(/\/products\/840098$/);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "8Mp (4K) Smart Hybrid Light fixed bullet network camera",
  );
  await expect(page.locator(".hero, .catalog-tabs")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Сагсанд нэмэх", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Сагс, 1 бүтээгдэхүүн", exact: true }),
  ).toBeVisible();
  await page.locator("header .brand").click();
  await expect(page).toHaveURL(/\/$/);
  await expect(
    page.getByRole("button", { name: "Сагс, 1 бүтээгдэхүүн", exact: true }),
  ).toBeVisible();
});

test("search from home opens the product page and survives refresh", async ({
  page,
}) => {
  await page.goto("/");
  const search = page.getByRole("textbox", { name: "Бүтээгдэхүүн хайх" });
  await search.fill("4Mp engineering");
  await search.press("Enter");
  await expect(page).toHaveURL(/\/products\?q=/);
  await expect(page.locator(".product-card")).toHaveCount(1);
  await page.reload();
  await expect(search).toHaveValue("4Mp engineering");
  await expect(page.locator(".product-name")).toHaveText(
    "4Mp engineering Bullet Q4",
  );
});
