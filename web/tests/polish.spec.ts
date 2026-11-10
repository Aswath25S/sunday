import { test, expect } from "@playwright/test";
import snapshot from "../public/data/client.json";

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
  await expect(page.getByRole("heading", { level: 1 })).toContainText("I’m Aswath Suresh.");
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

test("section navigation tracks scrolling on profiles, Method and Findings", async ({ page }) => {
  for (const [route,id] of [["/prospects/planta-new-york-9f5d1f/","score"],["/method/","scoring"],["/findings/","first-month"]]) {
    await page.goto(route);
    await page.locator(`#${id}`).evaluate(el=>el.scrollIntoView({block:"start"}));
    await expect(page.getByRole("navigation",{name:"In this page"}).locator(`a[href="#${id}"]`)).toHaveAttribute("aria-current","location");
  }
});

test("Digest starts concise and reveals additional context and sources on demand", async ({ page }) => {
  await page.goto("/digest/");
  const more=page.getByRole("button",{name:"More context and coverage",exact:true});
  await expect(more).toHaveAttribute("aria-expanded","false");
  const summary=page.locator(".digest-at-a-glance");
  const news=summary.getByRole("button",{name:"News used in this summary",exact:true});
  await expect(news).toHaveAttribute("aria-expanded","false");
  await expect(page.locator(".event-card").first()).not.toBeVisible();
  const citations=summary.locator(".digest-citations").first();
  const sources=citations.getByRole("button");
  await expect(sources).toHaveText(/^View \d+ sources?$/);
  await expect(sources).toHaveAttribute("aria-expanded","false");
  await expect(citations.locator("a").first()).not.toBeVisible();
  await sources.focus();
  await sources.press("Enter");
  await expect(citations.getByRole("link").first()).toBeVisible();
  await expect(citations.getByRole("link").first()).not.toContainText("official source");
  expect(await citations.getByRole("link").count()).toBe(Number((await sources.textContent())?.match(/\d+/)?.[0]));
  await page.getByRole("combobox",{name:"Digest period"}).click();
  await page.getByRole("option").nth(1).click();
  await expect(news).toHaveAttribute("aria-expanded","false");
  await expect(sources).toHaveAttribute("aria-expanded","false");
  await news.focus();
  await news.press("Enter");
  await expect(news).toHaveAttribute("aria-expanded","true");
  await expect(page.locator(".event-card")).toHaveCount(5);
  await expect(page.locator(".event-card").first()).toBeVisible();
  const citedUrls=await summary.locator("ol .signal-sources a").evaluateAll(links=>links.map(link=>link.getAttribute("href")));
  for (const link of await summary.locator(".event-card a.source-link").all()) expect(citedUrls).toContain(await link.getAttribute("href"));
  const countText = await page.getByRole("status").textContent();
  const total = Number(countText?.match(/of (\d+)/)?.[1]);
  await page.getByRole("button",{name:/Show \d+ more announcements/}).click();
  await expect(page.locator(".event-card")).toHaveCount(Math.min(10,total));
  await more.click();
  await expect(more).toHaveAttribute("aria-expanded","true");
  await expect(page.getByRole("heading",{name:"Companies without a collected announcement",exact:true})).toBeVisible();
  await expect(page.getByRole("navigation",{name:"Main navigation"}).getByRole("link",{name:"Brief",exact:true})).toHaveCount(0);
  await page.getByRole("button",{name:"Week",exact:true}).click();
  await expect(news).toHaveAttribute("aria-expanded","false");
  await expect(page.locator(".event-card").first()).not.toBeVisible();
});

test("company scope labels distinguish commerce platforms and order-and-pay products", async ({ page }) => {
  await page.goto("/competitors/");
  await expect(page.getByRole("heading",{level:1})).toHaveText("Restaurant technology landscape");
  await expect(page.getByRole("heading",{name:"Collected competitor announcements",exact:true})).toHaveCount(0);
  await expect(page.locator(".timeline")).toHaveCount(0);
  await expect(page.getByText("NEW-ENTRANT RADAR",{exact:true})).toHaveCount(0);
  await expect(page.getByRole("heading",{name:"New companies to watch",exact:true})).toHaveCount(0);
  const logos=page.locator(".competitor-card .company-logo img");
  await expect(logos).toHaveCount(13);
  await expect.poll(()=>logos.evaluateAll(images=>images.every(image=>(image as HTMLImageElement).complete&&(image as HTMLImageElement).naturalWidth>0))).toBe(true);
  await expect(page.getByRole("img",{name:"Square logo",exact:true})).toHaveAttribute("src","/brands/square.svg");
  await expect(page.locator(".competitor-card").filter({hasText:"Square"})).toContainText("retail");
  await page.getByRole("combobox",{name:"Competitor category"}).click();
  await page.getByRole("option",{name:"Order-and-pay products",exact:true}).click();
  await expect(page.locator(".competitor-card")).toHaveCount(3);
});

test("page headings and bodies share outer content edges across widths", async ({ page }) => {
  for (const width of [375,768,950,1440]) {
    await page.setViewportSize({width,height:950});
    for (const [route,body] of [["/digest/",".digest-reading"],["/about/",".about-card"],["/competitors/",".directory-grid"],["/prospects/",".prospect-explainer"],["/method/",".article-layout"],["/findings/",".article-layout"],["/ask/",".ask-layout"]]) {
      await page.goto(route);
      const header=await page.locator(".page-heading").boundingBox();
      const content=await page.locator(body).boundingBox();
      const description=await page.locator(".page-heading > p").boundingBox();
      expect(Math.abs(header!.x-content!.x),route).toBeLessThanOrEqual(1);
      expect(Math.abs(header!.width-content!.width),route).toBeLessThanOrEqual(1);
      expect(Math.abs(description!.x-content!.x),route).toBeLessThanOrEqual(1);
      expect(Math.abs(description!.width-content!.width),route).toBeLessThanOrEqual(1);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),route).toBe(true);
    }
  }
});

test("mobile in-page navigation remains visible and does not scroll the page when its active link changes", async ({ page }) => {
  await page.setViewportSize({width:375,height:950});
  await page.goto("/prospects/planta-new-york-9f5d1f/");
  await page.locator("#score").evaluate(el=>el.scrollIntoView({block:"start"}));
  const toc=page.getByRole("navigation",{name:"In this page"});
  const score=toc.locator('a[href="#score"]');
  await expect(score).toHaveAttribute("aria-current","location");
  await expect(toc).toBeInViewport();
  const box=(await toc.boundingBox())!;
  expect(box.y).toBeGreaterThanOrEqual(60);
  expect(box.y).toBeLessThan(100);
  const before=await page.evaluate(()=>scrollY);
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(before);
  await toc.locator('a[href="#venues"]').click();
  await expect(toc.locator('a[href="#venues"]')).toHaveAttribute("aria-current","location");
  const heading=await page.locator("#venues h2").boundingBox();
  expect(heading!.y).toBeGreaterThanOrEqual(box.y+box.height);
});

test("Digest period controls keep rounded padded shapes in hover and selected states", async ({ page }) => {
  for (const width of [375,1440]) {
    await page.setViewportSize({width,height:950});
    await page.goto("/digest/");
    const week=page.getByRole("button",{name:"Week",exact:true});
    for (const state of ["default","hover","selected"]) {
      if(state==="hover") await week.hover();
      if(state==="selected") await week.click();
      const style=await week.evaluate(el=>{const s=getComputedStyle(el);return {radius:parseFloat(s.borderRadius),left:parseFloat(s.paddingLeft),right:parseFloat(s.paddingRight),height:el.getBoundingClientRect().height};});
      expect(style.radius).toBeGreaterThan(20);
      expect(style.left).toBeGreaterThanOrEqual(12);
      expect(style.right).toBeGreaterThanOrEqual(12);
      expect(style.height).toBeGreaterThanOrEqual(43);
    }
    await expect(week).toHaveAttribute("aria-pressed","true");
    await expect(week).toHaveCSS("text-decoration-line", "none");
    await expect(week).toHaveCSS("color", "rgb(255, 255, 255)");
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.locator("#digest-tabs").screenshot({path:`test-results/digest-period-controls-${width}.png`, animations:"disabled"});
  }
});


test("custom Digest dates show news immediately and reset progressive loading", async ({ page }) => {
  await page.goto("/digest/?period=custom&start=2025-11-09&end=2026-11-09");
  const feed=page.getByRole("region",{name:"Company news and product updates",exact:true});
  await expect(feed).toBeVisible();
  await expect(feed.locator(".event-card")).toHaveCount(2);
  await expect(feed.locator(".event-card").first()).toBeVisible();
  await feed.getByRole("button",{name:"Show 5 more announcements",exact:true}).click();
  await expect(feed.locator(".event-card")).toHaveCount(7);
  await expect(feed.getByRole("button",{name:"Show all announcements",exact:true})).toBeVisible();
  await page.getByLabel("Start date",{exact:true}).fill("2026-06-01");
  await page.getByLabel("End date",{exact:true}).fill("2026-06-30");
  const matching=snapshot.events.filter(event=>event.event_date>="2026-06-01"&&event.event_date<="2026-06-30").sort((a,b)=>b.importance-a.importance||b.event_date.localeCompare(a.event_date));
  await expect(feed.locator(".event-card")).toHaveCount(2);
  await expect(feed.getByRole("status")).toHaveText(`Showing 2 of ${matching.length} announcements`);
  await expect(feed.locator(".event-card h3")).toHaveText(matching.slice(0,2).map(event=>event.title));
  await expect(feed.getByRole("button",{name:"Show all announcements",exact:true})).toHaveCount(0);
  await expect(page).toHaveURL(/start=2026-06-01&end=2026-06-30/);
});

test("Method pipeline rows explain inputs, process and limitations on demand", async ({ page }) => {
  for (const width of [375,768,1440]) {
    await page.setViewportSize({width,height:950});
    await page.goto("/method/");
    const table=page.getByRole("table",{name:"Table Radar pipeline stages and outputs",exact:true});
    const controls=table.getByRole("button");
    await expect(controls).toHaveCount(8);
    if (width<=650) {
      const outer=await table.boundingBox();
      const row=await table.locator(".expandable-summary > th").first().boundingBox();
      expect(row!.width).toBeGreaterThan(outer!.width-2);
    }
    const first=controls.nth(0), second=controls.nth(1);
    await expect(first).toHaveAttribute("aria-expanded","false");
    const detail=table.locator(".expandable-detail").first();
    await expect(detail).toHaveAttribute("aria-hidden","true");
    await first.focus();
    await first.press("Enter");
    await expect(first).toHaveAttribute("aria-expanded","true");
    await expect(detail.getByText("Inputs",{exact:true})).toBeVisible();
    await expect(detail.getByText("What happens",{exact:true})).toBeVisible();
    await expect(detail.getByText("Limitations",{exact:true})).toBeVisible();
    if (width>650) await table.locator(".expandable-summary").nth(1).locator("td").click();
    else await second.click();
    await expect(first).toHaveAttribute("aria-expanded","false");
    await expect(second).toHaveAttribute("aria-expanded","true");
    await second.focus();
    await second.press("Space");
    await expect(second).toHaveAttribute("aria-expanded","false");
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await expect(page.locator(".pipeline-flow")).toHaveCount(0);
  }
});
