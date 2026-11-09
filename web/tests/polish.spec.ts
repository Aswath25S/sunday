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
  await page.screenshot({
    path: "test-results/polish-prospects-mobile.png",
    fullPage: true,
  });
});

test("score dialog and stat tooltip support Escape and restore focus", async ({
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
  const score = page.getByRole("button", { name: /Why.* scores/ }).first();
  await score.click();
  const dialog = page.getByRole("dialog", { name: "Score breakdown" });
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "Close breakdown" }),
  ).toBeFocused();
  await expect(dialog).toHaveCSS("opacity", "1");
  await page.screenshot({ path: "test-results/polish-score-open.png" });
  await page.keyboard.press("Shift+Tab");
  await expect(
    dialog.getByRole("link", { name: "See group evidence" }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(score).toBeFocused();
});

test("tour step controls have usable targets and a selected indicator", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 950 });
  await page.goto("/");
  await page.getByRole("button", { name: "Replay guided tour" }).click();
  const first = page.getByRole("button", { name: "Tour step 1", exact: true });
  await expect(first).toHaveAttribute("aria-current", "step");
  const bounds = (await first.boundingBox())!;
  expect(bounds.width).toBeGreaterThanOrEqual(24);
  expect(bounds.height).toBeGreaterThanOrEqual(24);
  await page.getByRole("button", { name: "Tour step 2", exact: true }).click();
  await expect(first).not.toHaveAttribute("aria-current", "step");
  await page.getByRole("button", { name: "Tour step 6", exact: true }).click();
  const dialog = page.getByRole("dialog");
  const finish = (await dialog.getByRole("button", { name: "Explore on my own" }).boundingBox())!;
  const modal = (await dialog.boundingBox())!;
  expect(finish.x + finish.width).toBeLessThanOrEqual(modal.x + modal.width);
  expect(await dialog.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});
