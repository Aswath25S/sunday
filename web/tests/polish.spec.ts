import { test, expect } from "@playwright/test";

test("mobile filters show values and support keyboard selection and dismissal", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 950 });
  await page.goto("/prospects/");
  const city = page.getByRole("combobox", { name: "City", exact: true });
  await expect(city).toBeEnabled();
  expect((await city.boundingBox())!.width).toBeGreaterThan(140);
  await expect(city).toContainText("All cities");
  await city.focus();
  await city.press("ArrowDown");
  await expect(
    page.getByRole("listbox", { name: "City", exact: true }),
  ).toBeVisible();
  await city.press("End");
  await city.press("Enter");
  await expect(city).not.toContainText("All cities");
  await expect(page).toHaveURL(/city=/);
  await city.click();
  await city.press("Escape");
  await expect(city).toHaveAttribute("aria-expanded", "false");
  await city.click();
  await page.getByRole("heading", { level: 1 }).click();
  await expect(city).toHaveAttribute("aria-expanded", "false");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.locator(".filters").scrollIntoViewIfNeeded();
  await page.screenshot({ path: "test-results/polish-prospects-mobile.png" });
});

test("stat tooltips support Escape and stay inside the viewport", async ({
  page,
}) => {
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const info = page.getByRole("button", { name: /^About / }).first();
  await info.focus();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await expect(page.getByRole("tooltip")).toHaveCSS("opacity", "1");
  const tip = (await page.getByRole("tooltip").boundingBox())!;
  expect(tip.y).toBeGreaterThanOrEqual(0);
  expect(tip.y + tip.height).toBeLessThanOrEqual(page.viewportSize()!.height);
  await page.screenshot({ path: "test-results/polish-tooltip-open.png" });
  await info.press("Escape");
  await expect(page.getByRole("tooltip")).toBeHidden();

});

test("tour step controls have usable targets and a selected indicator", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 950 });
  await page.goto("/");
  await page.getByRole("button", { name: "Replay guided tour" }).click();
  await expect(page.getByRole("button", { name: "Previous", exact: true })).toBeDisabled();
  const first = page.getByRole("button", { name: "Tour step 1", exact: true });
  await expect(first).toHaveAttribute("aria-current", "step");
  const bounds = (await first.boundingBox())!;
  expect(bounds.width).toBeGreaterThanOrEqual(24);
  expect(bounds.height).toBeGreaterThanOrEqual(24);
  await page.getByRole("button", { name: "Tour step 2", exact: true }).click();
  await expect(first).not.toHaveAttribute("aria-current", "step");
  await page.getByRole("button", { name: "Previous", exact: true }).click();
  await expect(first).toHaveAttribute("aria-current", "step");
  await page.getByRole("button", { name: "Tour step 6", exact: true }).click();
  await expect.poll(() => first.evaluate(el => getComputedStyle(el, "::before").backgroundColor)).toBe("rgb(230, 230, 230)");
  const dialog = page.getByRole("dialog");
  const finish = (await dialog.getByRole("button", { name: "Explore on my own" }).boundingBox())!;
  await expect(dialog).toHaveCSS("opacity", "1");
  const modal = (await dialog.boundingBox())!;
  expect(modal.y).toBeGreaterThanOrEqual(0);
  expect(modal.y + modal.height).toBeLessThanOrEqual(page.viewportSize()!.height);
  expect(finish.x + finish.width).toBeLessThanOrEqual(modal.x + modal.width);
  expect(await dialog.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
  await page.screenshot({ path: "test-results/followup-tour-mobile.png" });
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("checkbox filters occupy their own row and update both ways", async ({ page }) => {
  await page.goto("/prospects/");
  const check = page.getByRole("checkbox", { name: "Private dining", exact: true });
  const filters = (await page.locator(".filters").boundingBox())!;
  const choices = (await page.locator(".filter-checkboxes").boundingBox())!;
  expect(choices.y).toBeGreaterThanOrEqual(filters.y + filters.height);
  await check.check();
  await expect(check).toBeChecked();
  await expect(page).toHaveURL(/private=1/);
  await expect(check).toHaveCSS("background-color", "rgb(169, 0, 139)");
  await page.screenshot({ path: "test-results/followup-filters-checked.png" });
  await check.uncheck();
  await expect(check).not.toBeChecked();
  await expect(page).not.toHaveURL(/private=1/);
});

test("row hover, whole-row links, route cross-fade, and About contacts work", async ({ page }) => {
  await page.goto("/prospects/");
  await page.evaluate(() => {
    const doc = document as Document & { startViewTransition?: (update: () => Promise<void>) => unknown };
    const original = doc.startViewTransition?.bind(document);
    (window as unknown as { transitionCount: number }).transitionCount = 0;
    if (original) doc.startViewTransition = update => {
      (window as unknown as { transitionCount: number }).transitionCount++;
      return original(update);
    };
  });
  const row = page.locator(".prospect-row").first();
  const cell = row.locator('td[data-label="City"]');
  await cell.scrollIntoViewIfNeeded();
  const before = await cell.evaluate(el => getComputedStyle(el).backgroundColor);
  const box = (await cell.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect.poll(() => cell.evaluate(el => getComputedStyle(el).backgroundColor)).not.toBe(before);
  await page.screenshot({ path: "test-results/followup-row-hover.png" });
  const link = row.getByRole("link", { name: /^View / });
  const href = await link.getAttribute("href");
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL(href!);
  await expect(page.getByRole("heading", { name: "Why this score?", exact: true })).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { transitionCount: number }).transitionCount)).toBe(1);
  await page.getByRole("link", { name: "About this project", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Why I built Table Radar");
  await expect(page.getByRole("link", { name: /LinkedIn/ })).toHaveAttribute("href", "https://www.linkedin.com/in/aswathsuresh25/");
  await expect(page.getByRole("link", { name: /aswathsureshjhu@gmail.com/ })).toHaveAttribute("href", "mailto:aswathsureshjhu@gmail.com");
});

test("reduced motion skips route snapshots", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => { (document as Document & { startViewTransition: () => never }).startViewTransition = () => { throw new Error("Reduced motion must skip snapshots"); }; });
  await page.getByRole("link", { name: "Prospects", exact: true }).click();
  await expect(page).toHaveURL(/prospects/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Restaurant groups to contact");
});

test("mobile About links stay inside the content card", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 950 });
  await page.goto("/about/");
  const card = (await page.locator(".about-card").boundingBox())!;
  const button = (await page.getByRole("link", { name: "Review the sources and limitations" }).boundingBox())!;
  expect(button.x + button.width).toBeLessThanOrEqual(card.x + card.width);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: "test-results/followup-about-mobile.png", fullPage: true });
});
