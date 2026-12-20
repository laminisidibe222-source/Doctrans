import { createRequire } from 'node:module';
const require = createRequire('C:/Users/B.T.M/');
const puppeteer = require('puppeteer-core');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox'] });
const p = await browser.newPage();
await p.setViewport({ width: 1440, height: 900 });
await p.goto('http://127.0.0.1:4400/', { waitUntil: 'networkidle2' });
await sleep(600);
const m = await p.evaluate(() => {
  const cs = (s, prop) => { const e = document.querySelector(s); return e ? getComputedStyle(e)[prop] : null; };
  const cx = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return Math.round(b.x + b.width / 2); };
  return {
    h2_size: cs('.dt2-h2', 'fontSize'), h2_color: cs('.dt2-h2', 'color'),
    trustH2_size: cs('.dt2-trust h2', 'fontSize'), trustH2_color: cs('.dt2-trust h2', 'color'),
    finalH2_size: cs('.dt2-final h2', 'fontSize'), finalH2_color: cs('.dt2-final h2', 'color'),
    priceLead_h3_color: cs('.dt2-price--lead h3', 'color'),
    compare: { head2: cx('.dt2-compare-head span:nth-child(2)'), head3: cx('.dt2-compare-head span:nth-child(3)'), yes: cx('.dt2-compare-line .yes'), no: cx('.dt2-compare-line .no') },
    heroH1: cs('.dt2-hero-copy h1', 'fontSize'), heroEm: cs('.dt2-hero-copy h1 em', 'color'),
    subMargin: cs('.dt2-hero-sub', 'marginTop'),
  };
});
console.log('landing', JSON.stringify(m));
// dashboard : taille du titre "Vos statistiques"
await p.evaluate(() => { localStorage.setItem('doctrans_token','x'); localStorage.setItem('doctrans_email','demo@x.test'); });
await p.reload({ waitUntil: 'networkidle2' });
await sleep(1200);
console.log('dashboard', JSON.stringify(await p.evaluate(() => {
  const cs = (s, prop) => { const e = document.querySelector(s); return e ? getComputedStyle(e)[prop] : null; };
  return { h2_size: cs('.dt-h2', 'fontSize'), hello_h1: cs('.dt-hello h1', 'fontSize'), strip_strong: cs('.dt-strip__text strong', 'fontSize'), card_h3: cs('.dt-card h3', 'fontSize'), stat_b: cs('.dt-stat b', 'fontSize') };
})));
await browser.close();
