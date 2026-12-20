import { createRequire } from 'node:module';
const require = createRequire('C:/Users/B.T.M/');
const puppeteer = require('puppeteer-core');
const BASE = 'http://127.0.0.1:4400';
const OUT = 'C:/Users/B.T.M/Desktop/Docstrans/_qa/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox', '--hide-scrollbars'] });
const report = [];

async function page(w, h, mobile, dpr = 1) {
  const p = await browser.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile });
  const errors = [];
  p.on('pageerror', (e) => errors.push('pageerror: ' + e.message.slice(0, 160)));
  p.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 160)); });
  await p.goto(BASE + '/', { waitUntil: 'networkidle2', timeout: 60000 });
  await p.evaluate(() => { try { localStorage.clear(); } catch {} });
  await p.reload({ waitUntil: 'networkidle2', timeout: 60000 });
  await sleep(800);
  return { p, errors };
}

// Desktop landing
{
  const { p, errors } = await page(1440, 900, false);
  await p.screenshot({ path: OUT + 'L-d-hero.png' });
  await p.screenshot({ path: OUT + 'L-d-full.png', fullPage: true });
  const info = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, h: document.documentElement.scrollHeight, nav: document.querySelector('.dt2-nav')?.getBoundingClientRect().width }));
  report.push({ tag: 'L-d', info, errors });
  await p.close();
}
// Tablet + mobile landing
for (const [w, h, tag] of [[1024, 800, 'L-t'], [390, 844, 'L-m'], [320, 700, 'L-xs']]) {
  const { p, errors } = await page(w, h, true, 2);
  await p.screenshot({ path: OUT + `${tag}-hero.png` });
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.45));
  await sleep(500);
  await p.screenshot({ path: OUT + `${tag}-mid1.png` });
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.72));
  await sleep(500);
  await p.screenshot({ path: OUT + `${tag}-mid2.png` });
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await sleep(500);
  await p.screenshot({ path: OUT + `${tag}-foot.png` });
  const info = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  // menu mobile
  await p.evaluate(() => window.scrollTo(0, 0));
  await sleep(300);
  const burger = await p.$('.dt2-burger');
  let drawer = null;
  if (burger) {
    const vis = await p.evaluate(() => getComputedStyle(document.querySelector('.dt2-burger')).display);
    if (vis !== 'none') {
      await burger.click(); await sleep(400);
      drawer = await p.evaluate(() => { const d = document.querySelector('.dt2-drawer'); if (!d) return null; const r = d.getBoundingClientRect(); return { x: Math.round(r.x), r: Math.round(r.right), w: Math.round(r.width), items: d.querySelectorAll('a,button').length }; });
      await p.screenshot({ path: OUT + `${tag}-drawer.png` });
    }
  }
  report.push({ tag, info, drawer, errors });
  await p.close();
}
// Login + Signup desktop & mobile
for (const [w, h, mobile, t] of [[1440, 900, false, 'd'], [390, 844, true, 'm']]) {
  const { p, errors } = await page(w, h, mobile, mobile ? 2 : 1);
  await p.evaluate(() => document.querySelector('.dt2-nav-login') ? document.querySelector('.dt2-nav-login').click() : null);
  const hasLogin = await p.evaluate(() => !!document.querySelector('.au'));
  if (!hasLogin) {
    // mobile : passer par le tiroir
    await p.evaluate(() => document.querySelector('.dt2-burger')?.click());
    await sleep(300);
    await p.evaluate(() => [...document.querySelectorAll('.dt2-drawer button')].find((b) => /connecter|log in/i.test(b.textContent))?.click());
  }
  await sleep(900);
  const loginInfo = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, h1: document.querySelector('.au-main h1')?.textContent, aside: !!document.querySelector('.au-aside') && getComputedStyle(document.querySelector('.au-aside')).display !== 'none' }));
  await p.screenshot({ path: OUT + `A-${t}-login.png` });
  await p.evaluate(() => document.querySelector('.au-foot .au-link')?.click());
  await sleep(900);
  const signupInfo = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, h1: document.querySelector('.au-main h1')?.textContent, fields: document.querySelectorAll('.au-field').length }));
  await p.screenshot({ path: OUT + `A-${t}-signup.png` });
  report.push({ tag: 'A-' + t, loginInfo, signupInfo, errors });
  await p.close();
}
console.log(JSON.stringify(report, null, 1));
await browser.close();
