import {test,expect} from '@playwright/test';
import data from '../public/data/snapshot.json';
const routes=['/','/prospects/','/competitors/','/digest/','/brief/','/ask/','/findings/','/method/','/about/',...data.groups.map(g=>'/prospects/'+g.slug+'/'),...data.competitors.map(c=>'/competitors/'+c.slug+'/')];
for(const width of [375,1440])test('routes render without overflow at '+width,async({page})=>{test.setTimeout(600000);await page.setViewportSize({width,height:950});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));for(const route of routes){const response=await page.goto(route);expect(response?.status(),route).toBe(200);await expect(page.locator('h1')).toBeVisible();const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);expect(overflow,route).toBe(false)}expect(errors).toEqual([])});
test('filters and lead score explanations work',async({page})=>{
 await page.goto('/prospects/');
 await page.getByLabel('Search restaurant groups').fill('zzzz-no-match');
 await expect(page.getByText('No groups match these filters')).toBeVisible();
 await page.getByRole('button',{name:'Reset filters'}).click();
 await expect(page.getByRole('button',{name:/Why.* scores/})).toHaveCount(0);
 await page.getByRole('combobox',{name:'City',exact:true}).click();
 await page.getByRole('option',{name:'Miami',exact:true}).click();
 await expect(page).toHaveURL(/city=miami/);
 const row=page.locator('.prospect-row').first();
 const href=await row.getByRole('link',{name:/^View /}).getAttribute('href');
 await row.scrollIntoViewIfNeeded();
 const box=(await row.locator('td[data-label="City"]').boundingBox())!;
 await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
 await expect(page).toHaveURL(href!);
 await expect(page.getByRole('heading',{name:'Why this score?',exact:true})).toBeVisible();
 await expect(page.getByRole('dialog')).toBeHidden();
});
test('DuckDB runs a query entirely from static assets',async({page})=>{await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());await page.goto('/ask/');await page.getByRole('button',{name:'Run SQL',exact:true}).click();await expect(page.getByRole('status')).toContainText('ran entirely in your browser',{timeout:45000});await expect(page.locator('.query-error')).toHaveCount(0);await page.getByLabel('SQL query').fill('SELECT * FROM v_groups; DROP TABLE v_groups');await page.getByRole('button',{name:'Run SQL',exact:true}).click();await expect(page.locator('.query-error')).toBeVisible()});
test('digest custom ranges and tour work',async({page})=>{await page.goto('/digest/');await page.getByRole('button',{name:'Custom',exact:true}).click();await page.getByLabel('Start date').fill('2020-01-01');await page.getByLabel('End date').fill('2020-01-02');await expect(page.getByRole('heading',{name:'No events in this window'})).toBeVisible();await page.getByRole('button',{name:'Replay guided tour'}).click();for(let i=0;i<5;i++)await page.getByRole('button',{name:'Next',exact:true}).click();await expect(page.getByRole('dialog')).toContainText('Explore the data yourself');await page.getByRole('button',{name:'Explore on my own'}).click();await expect(page.getByRole('dialog')).toBeHidden()});
test('capture desktop and mobile home',async({page})=>{await page.setViewportSize({width:1440,height:1000});await page.goto('/');if(await page.getByLabel('Dismiss tour invitation').isVisible())await page.getByLabel('Dismiss tour invitation').click();await page.screenshot({path:'test-results/home-desktop.png',fullPage:true});await page.setViewportSize({width:375,height:950});await page.screenshot({path:'test-results/home-mobile.png',fullPage:true})});
test('historical digests and focused prospect profiles are published',async({page})=>{
  await page.goto('/digest/');
  const period=page.getByRole('combobox',{name:'Digest period'});
  await period.click();
  await expect(page.getByRole('option')).toHaveCount(12);
  const previous=data.digests.filter(d=>d.period_type==='month')[1];
  await page.getByRole('option').nth(1).click();
  await expect(page.getByRole('heading',{name:previous.headline,exact:true})).toBeVisible();
  const prospect=data.groups[0];
  await page.goto(`/prospects/${prospect.slug}/`);
  await expect(page.getByRole('heading',{name:'Why this score?',exact:true})).toBeVisible();
  await expect(page.locator('#outreach, #proof')).toHaveCount(0);

});
