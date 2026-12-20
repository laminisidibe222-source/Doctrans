import { createRequire } from 'node:module';
const require = createRequire('C:/Users/B.T.M/');
const puppeteer = require('puppeteer-core');
const BASE = 'http://127.0.0.1:4400';
const OUT = 'C:/Users/B.T.M/Desktop/Docstrans/_qa/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox', '--hide-scrollbars'] });
const p = await browser.newPage();
await p.setViewport({ width: 1440, height: 900 });
await p.goto(BASE + '/', { waitUntil: 'networkidle2' });
await sleep(700);
const sfx = ['hero', 'cluster', 'strip', 'split', 'features', 'how', 'trust', 'compare', 'pricing', 'faq', 'final', 'footer'];
const map = {
  hero: '.dt2-hero-board', cluster: '.dt2-cluster', strip: '.dt2-strip', split: '.dt2-split',
  features: '.dt2-feats', how: '.dt2-steps', trust: '.dt2-trust', compare: '.dt2-compare-card',
  pricing: '.dt2-prices', faq: '.dt2-faq', final: '.dt2-final', footer: '.dt2-footer',
};
for (const k of sfx) {
  const el = await p.$(map[k]);
  if (!el) { console.log('MISSING', k); continue; }
  await el.screenshot({ path: OUT + `E-${k}.png` });
}
await p.evaluate(() => window.scrollTo(0, 0));
await sleep(300);
await p.screenshot({ path: OUT + 'E-top.png' });
console.log('done');
await browser.close();
