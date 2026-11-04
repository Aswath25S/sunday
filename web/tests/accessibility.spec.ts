import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('home and tool accessibility',async({page})=>{for(const route of ['/','/prospects/','/ask/']){await page.goto(route);if(await page.getByLabel('Dismiss tour invitation').isVisible())await page.getByLabel('Dismiss tour invitation').click();const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();if(results.violations.length)throw new Error(route+' '+JSON.stringify(results.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))))}});
