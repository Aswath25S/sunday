import { test, expect } from "@playwright/test";
import snapshot from "../public/data/client.json";

test.describe("phone flows", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 });

  test("navigation closes after selection and Custom news is immediately visible", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Toggle navigation", exact: true });
    await toggle.tap();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Digest", exact: true }).tap();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await page.getByRole("button", { name: "Custom", exact: true }).tap();
    const feed = page.getByRole("region", { name: "Company news and product updates", exact: true });
    await expect(feed.locator(".event-card").first()).toBeVisible();
    await expect(feed.locator(".event-card")).toHaveCount(2);
    await feed.getByRole("button", { name: /Show \d+ more announcements/ }).tap();
    await expect(feed.locator(".event-card")).toHaveCount(7);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

  test("map renders markers, opens a profile link and returns to the list", async ({ page }) => {
    // Keep the rendering/interaction test independent of the tile provider's uptime.
    await page.route("https://tiles.openfreemap.org/**", route => route.fulfill({ json: { version: 8, sources: {}, layers: [{ id: "background", type: "background", paint: { "background-color": "#fff" } }] } }));
    await page.goto("/prospects/");
    await page.getByLabel("Search restaurant groups", { exact: true }).fill("PLANTA");
    await page.getByRole("button", { name: "Map", exact: true }).tap();
    const marker = page.locator(".map-marker").first();
    await expect(marker).toBeVisible({ timeout: 20000 });
    await marker.tap();
    const profile = page.locator(".maplibregl-popup a");
    await expect(profile).toBeVisible();
    await expect(profile).toHaveAttribute("href", /^\/prospects\//);
    await page.getByRole("button", { name: "List", exact: true }).tap();
    await expect(page.locator(".prospect-row").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

  test("map failure leaves a clear fallback and working list", async ({ page }) => {
    await page.route("https://tiles.openfreemap.org/**", route => route.abort());
    await page.goto("/prospects/");
    await page.getByLabel("Search restaurant groups", { exact: true }).fill("PLANTA");
    await page.getByRole("button", { name: "Map", exact: true }).tap();
    await expect(page.getByRole("status")).toContainText(/map|browser/i, { timeout: 20000 });
    // Return to the list even if a browser cannot initialise WebGL.
    await page.getByRole("button", { name: "List", exact: true }).tap();
    await expect(page.locator(".prospect-row").first()).toBeVisible();
  });

  test("a data question runs on the phone without external services", async ({ page }) => {
    await page.route("**/*", route => new URL(route.request().url()).hostname === "127.0.0.1" ? route.continue() : route.abort());
    await page.goto("/ask/");
    await page.getByRole("button", { name: "Run SQL", exact: true }).tap();
    await expect(page.getByRole("status")).toContainText("ran entirely in your browser", { timeout: 45000 });
    await expect(page.locator(".query-error")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});

test("company news follows the shared progressive loading pattern", async ({ page }) => {
  await page.goto("/competitors/toast/");
  const total = snapshot.events.filter(event => event.competitor_id === "toast").length;
  await expect(page.locator(".event-card")).toHaveCount(5);
  await expect(page.getByRole("status")).toHaveText(`Showing 5 of ${total} announcements`);
  await page.getByRole("button", { name: "Show 5 more announcements", exact: true }).click();
  await expect(page.locator(".event-card")).toHaveCount(10);
  await page.getByRole("button", { name: "Show all announcements", exact: true }).click();
  await expect(page.locator(".event-card")).toHaveCount(total);
  await page.goto("/competitors/square/");
  await expect(page.locator(".event-card")).toHaveCount(5);
});

test("the tour invitation stays outside the main content at every size", async ({ page }) => {
  for (const width of [375, 950, 1440]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/");
    const offer = page.locator(".tour-offer");
    await expect(offer).toBeVisible();
    const main = (await page.locator("main").boundingBox())!;
    const box = (await offer.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(main.y + main.height - 1);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
  }
});

test("profile values align when metric captions wrap", async ({ page }) => {
  for (const width of [375, 430, 768, 1440]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/prospects/blue-sushi-sake-grill-privacy-policy-flagship-restaurant-group-cf67ab/");
    const rows = await page.locator(".profile-stat-grid").evaluate(grid => {
      const values = [...grid.children].map(cell => ({ row: cell.getBoundingClientRect().top, value: cell.querySelector("b")!.getBoundingClientRect().top }));
      return values.map(cell => values.filter(other => Math.abs(other.row - cell.row) < 1).map(other => other.value));
    });
    for (const row of rows) expect(Math.max(...row) - Math.min(...row)).toBeLessThanOrEqual(1);
  }
});

test("phone query results keep words readable and scroll inside their region", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 950 });
  await page.goto("/ask/");
  await page.getByRole("button", { name: "Run SQL", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("ran entirely in your browser", { timeout: 45000 });
  const cell = page.locator(".result-table tbody tr").first().locator("td:not(.numeric)").first();
  const dimensions = await cell.evaluate(element => {
    const style = getComputedStyle(element);
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d")!;
    context.font = `${style.fontSize} ${style.fontFamily}`;
    const longest = (element.textContent || "").split(/\s+/).sort((a, b) => b.length - a.length)[0];
    return { needed: context.measureText(longest).width + parseFloat(style.paddingLeft) + parseFloat(style.paddingRight), width: element.clientWidth };
  });
  expect(dimensions.width).toBeGreaterThanOrEqual(dimensions.needed);
  expect(await page.locator(".result-table").evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
