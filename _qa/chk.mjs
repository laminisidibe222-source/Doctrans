import { createRequire } from 'node:module';
const require = createRequire('C:/Users/B.T.M/');
const puppeteer = require('puppeteer-core');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox'] });
const p = await browser.newPage();
await p.setViewport({ width: 1440, height: 900 });
await p.goto('http://127.0.0.1:4400/', { waitUntil: 'networkidle2' });
await sleep(600);
console.log(JSON.stringify(await p.evaluate(() => {
  const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { top: Math.round(b.top + scrollY), bottom: Math.round(b.bottom + scrollY), h: Math.round(b.height), w: Math.round(b.width) }; };
  return {
    cards: ['.dt2-card-facts', '.dt2-card-preview', '.dt2-card-offer'].map(r),
    h1: r('.dt2-hero-copy h1'), sub: r('.dt2-hero-sub'), lead: r('.dt2-hero-copy'),
    art: r('.dt2-hero-art'), board: r('.dt2-hero-board'), nav: r('.dt2-nav-wrap'),
    em: getComputedStyle(document.querySelector('.dt2-hero-copy h1 em')).color,
  };
}), null, 1));
await browser.close();
