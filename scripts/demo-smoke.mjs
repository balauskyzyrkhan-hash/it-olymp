// Smoke test of the demo build (database inside the browser). Run after: VITE_DEMO=1 vite build --outDir /tmp/dist-demo
import { chromium } from 'playwright-core';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
const DIST = process.env.E2E_DIST ?? '/tmp/dist-demo'; const APP = 'http://demo.test';
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.data': 'application/octet-stream' };
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
const problems = [];
await ctx.route('https://fonts.**', (r) => r.abort());
await ctx.route(APP + '/**', (r) => { let p = new URL(r.request().url()).pathname; if (p === '/') p = '/index.html'; const f = join(DIST, p); return existsSync(f) ? r.fulfill({ body: readFileSync(f), contentType: types[extname(f)] ?? 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' }); });
const page = await ctx.newPage();
page.on('pageerror', (e) => problems.push('pageerror ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) problems.push('console ' + m.text()); });
const step = (m) => console.log('✓', m);
try {
  const t0 = Date.now();
  await page.goto(APP + '/#/login'); await page.getByRole('button', { name: 'Оқушы' }).click();
  await page.waitForSelector('text=/Сәлем, Айгерим/', { timeout: 60000 }); step(`student one-click login (${((Date.now() - t0) / 1000).toFixed(1)} s incl. DB setup)`);
  await page.screenshot({ path: '/tmp/demo-1.png' });
  await page.goto(APP + '/#/app/quiz?type=diagnostic&subject=biology'); await page.waitForSelector('text=/Сұрақ 1 \\//');
  await page.getByRole('button', { name: /Келесі/ }).click(); step('diagnostic question shown and navigable');
  await page.reload(); await page.waitForSelector('text=/Сұрақ 1 \\//'); step('reload keeps session + database');
  await page.goto(APP + '/#/app'); await page.getByRole('button', { name: 'Шығу' }).click();
  await page.goto(APP + '/#/login'); await page.getByRole('button', { name: 'Мұғалім' }).click();
  await page.waitForSelector('text=/7 «П» \\(демо\\)/'); step('teacher one-click login sees demo class');
  await page.screenshot({ path: '/tmp/demo-2.png' });
  await page.getByRole('link', { name: 'Тапсырмалар' }).click(); await page.getByRole('button', { name: 'Жаңа тапсырма' }).first().click();
  await page.getByRole('dialog').getByLabel('Атауы').fill('Демо тапсырма'); await page.waitForSelector('text=/Таңдалды: [1-9]/');
  await page.getByRole('dialog').getByRole('button', { name: 'Тапсырма беру' }).click(); await page.waitForTimeout(1500); if (await page.getByRole('dialog').count()) console.log('DIALOG:', (await page.getByRole('dialog').innerText()).slice(-400)); await page.waitForSelector('text=Демо тапсырма'); step('teacher creates assignment');
  await page.getByRole('button', { name: /Демоны қалпына/ }).click(); await page.getByRole('dialog').getByRole('button', { name: 'Иә' }).click();
  await page.waitForTimeout(3000); step('reset demo works');
} catch (e) { console.log('✗', e.message.split('\n')[0]); await page.screenshot({ path: '/tmp/demo-fail.png' }); console.log('URL', page.url()); process.exitCode = 1; }
await browser.close();
console.log(problems.length ? 'Problems:\n' + [...new Set(problems)].join('\n') : 'no console errors');
