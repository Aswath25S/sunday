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
  await expect(page.getByRole("button", { name: "Previous", exact: true })).toHaveCount(0);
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

test("About follows Method, tour restores rounded focus, and overview values align", async ({ page }) => {
  await page.setViewportSize({width:1440,height:950});
  await page.goto("/");
  const links = await page.getByRole("navigation", {name:"Main navigation"}).getByRole("link").allTextContents();
  expect(links.slice(-2)).toEqual(["Method", "About"]);
  const tour = page.locator(".nav-actions .tour-button");
  await tour.click();
  await expect(page.getByRole("dialog")).toHaveCSS("opacity", "1");
  await page.screenshot({path:"test-results/latest-tour-first-step.png"});
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(tour).toBeFocused();
  await page.screenshot({path:"test-results/latest-tour-restored-focus.png"});
  expect(await tour.evaluate(el => parseFloat(getComputedStyle(el).borderRadius))).toBeGreaterThan(0);
  const positions=await page.locator(".stat-value").evaluateAll(nodes=>nodes.map(node=>node.getBoundingClientRect().y));
  expect(Math.max(...positions)-Math.min(...positions)).toBeLessThanOrEqual(1);
  await page.locator(".overview-band").screenshot({path:"test-results/latest-kpi-alignment.png"});
});

test("prospects reveal batches and reset the visible batch when filtering", async ({ page }) => {
  await page.goto("/prospects/");
  await expect(page.locator(".prospect-row")).toHaveCount(25);
  await expect(page.getByRole("button", {name:/^Load all/})).toHaveCount(0);
  await page.getByRole("button", {name:"Load 25 more",exact:true}).click();
  await expect(page.locator(".prospect-row")).toHaveCount(50);
  await page.locator(".list-loading").screenshot({path:"test-results/latest-list-actions.png"});
  await page.getByRole("button", {name:/^Load all/}).click();
  await expect(page.locator(".prospect-row")).toHaveCount(1270);
  await page.getByRole("combobox", {name:"City",exact:true}).click();
  await page.getByRole("option", {name:"Miami",exact:true}).click();
  await expect(page.locator(".prospect-row")).toHaveCount(25);
  await page.getByRole("button",{name:"Reset filters",exact:true}).click();
  await expect(page.locator(".prospect-row")).toHaveCount(25);
});

test("expanded navigation fits tablet widths", async ({ page }) => {
  for (const width of [651,700,850,851,900,950]) {
    await page.setViewportSize({width,height:950});
    await page.goto("/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.getByRole("button",{name:"Toggle navigation",exact:true}).click();
    await expect(page.getByRole("navigation",{name:"Main navigation"}).getByRole("link",{name:"About",exact:true})).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test("Back restores expanded prospects while a fresh list starts with 25", async ({ page }) => {
  await page.goto("/prospects/");
  await page.getByRole("button",{name:"Load 25 more",exact:true}).click();
  await expect(page).toHaveURL(/shown=50/);
  const link = page.locator(".prospect-row").nth(44).locator(".group-name");
  await link.scrollIntoViewIfNeeded();
  const top = await page.evaluate(() => scrollY);
  await link.click();
  await expect(page).toHaveURL(/\/prospects\/[^/?]+\/$/);
  await page.goBack();
  await expect(page.locator(".prospect-row")).toHaveCount(50);
  await expect(page.locator(".prospect-row").nth(44)).toBeInViewport();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(top - 50);
  await page.goto("/prospects/");
  await expect(page.locator(".prospect-row")).toHaveCount(25);
});

test("profiles show readable evidence, explain contributions and distinguish map records", async ({ page }) => {
  await page.goto("/prospects/planta-new-york-9f5d1f/");
  await expect(page.locator("#operations")).not.toContainText("widgets.resy.com");
  await expect(page.locator("#operations")).not.toContainText("fonts.g");
  await expect(page.locator("#operations")).toContainText("SevenRooms");
  await expect(page.locator("#score")).toContainText("Contribution");
  await expect(page.locator("#score")).toContainText("27 points");
  await expect(page.locator("#score")).toContainText("95.2 points");
  await expect(page.locator("#outreach, #proof")).toHaveCount(0);
  const locations=page.locator(".location-record");
  expect(await locations.count()).toBeGreaterThan(1);
  const descriptions=await locations.allTextContents();
  expect(new Set(descriptions).size).toBe(descriptions.length);
  await expect(locations.first().getByRole("link",{name:"Map position"})).toHaveAttribute("href", /openstreetmap.org/);
});

test("About highlights identity and shortlist action stays on one line", async ({ page }) => {
  await page.goto("/about/");
  await expect(page.locator(".about-highlight")).toHaveText(["Aswath Suresh", "Founder’s Associate, Data & AI"]);
  await page.goto("/");
  const button=page.getByRole("link",{name:"All prospects",exact:true});
  await expect(button).toHaveCSS("white-space","nowrap");
  await expect(button).toHaveCSS("flex-shrink","0");
});
