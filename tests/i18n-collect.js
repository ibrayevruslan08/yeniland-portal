// Walks every screen in one language and reports the Russian texts that have no translation yet
// (page, site plan, dialogs, toasts, admin, PDF pages, WhatsApp text). Needs the static server (BASE) and the mock API (API).
// Usage: LANG_UI=en node tests/i18n-collect.js  → prints the count and writes OUT/missing-<lang>.json
// PART=units|offer|admin walks one part only, so the three can run side by side (each with its own OUT); SHARD=1/2, 2/2 splits the unit pages
const {chromium} = require('playwright'); const fs = require('fs'), path = require('path');
const B = process.env.BASE || 'http://localhost:8765/', API = process.env.API || 'http://localhost:8790/', OUT = process.env.OUT || '/tmp/shots', LANG = process.env.LANG_UI || 'en';
const L = /^[a-z]{2}$/.test(LANG) ? LANG : 'en';
const GS = fs.readFileSync(path.join(__dirname, '..', 'backend', 'Code.gs'), 'utf8'), ADMIN = /function adminPass_/.test(GS) ? 'mock-admin-pass' : GS.match(/ADMIN_PASSWORD = '([^']*)'/)[1];
const LOGIN = GS.match(/ADMIN_LOGIN = '([^']*)'/)[1];
const data = fs.readFileSync(path.join(__dirname, '..', 'data.js'), 'utf8').replace(/api: *'[^']*'/, "api: '" + API + "'");
fs.mkdirSync(OUT, {recursive:true});
const part = k => !process.env.PART || process.env.PART.split(',').includes(k);
let dump = () => {};
(async () => {
  const b = await chromium.launch(); const errs = [], miss = new Set(), wa = [];
  dump = () => fs.writeFileSync(OUT + '/missing-' + L + '.json', JSON.stringify([...miss].sort(), null, 1));
  const c = await b.newContext({viewport:{width:1440, height:900}, acceptDownloads:true});
  await c.route('**/data.js*', r => r.fulfill({body:data, contentType:'application/javascript'}));
  await c.addInitScript(l => {window.__i18nStrict = true; localStorage.setItem('yl-lang', l); const mm = window.matchMedia.bind(window); window.matchMedia = q => q === '(pointer:coarse)' ? {matches:!window.__pc} : mm(q); navigator.canShare = d => !!(d && d.files); navigator.share = async d => {window.__shared = d.text}}, L);
  const p = await c.newPage(); p.setDefaultTimeout(10000); p.on('pageerror', e => errs.push('PE ' + e.message)); p.on('console', m => {if (m.type() === 'error') errs.push('CE ' + m.text())});
  // texts the dictionary misses, plus any Russian still visible (a phrase only half translated by the " · " / ", " fallback)
  const grab = async () => {try {(await p.evaluate(() => CCI18N.missing())).forEach(x => miss.add(x));
    (await p.evaluate(() => {const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) {const n = w.currentNode, el = n.parentElement; if (/[А-Яа-яЁё]/.test(n.nodeValue) && !el.closest('[data-notr],script,style,textarea') && el.offsetParent !== null) out.push(n.nodeValue.trim())} return out})).forEach(x => miss.add('VISIBLE: ' + x))} catch (e) {}};
  // the offer panel: open, wait for the live PDF, send, close
  const panel = async () => {if (!await p.$('#drw.on .drw')) await p.click('[data-act=kp-open]'); await p.waitForSelector('#drw.on .drw', {timeout:8000}); await p.waitForTimeout(150);
    await p.waitForFunction(() => {const e = document.querySelector('.pvb'); return !e || !e.classList.contains('busy') && e.querySelectorAll('.pvs img').length}, null, {timeout:30000})};
  const shut = async () => {if (await p.$('.drw header [data-act=kp-close]')) {await p.click('.drw header [data-act=kp-close]'); await p.waitForTimeout(400)}};
  const send = async () => {await p.evaluate(() => window.__shared = null); await p.click('.drw [data-ch=whatsapp]'); await p.waitForFunction(() => window.__shared, null, {timeout:30000}); wa.push(await p.evaluate(() => window.__shared)); await p.waitForSelector('.snd-ok'); await grab(); await p.click('[data-act=dclose]')};
  const go = async (h, w = 350) => {await grab(); await p.goto(B + h); await p.waitForTimeout(w)};
  const tap = async (sel, w = 150) => {await p.click(sel).catch(() => {}); await p.waitForTimeout(w); await grab()};
  // public landing: site plan, card, fullscreen
  await go('#/', 600); await tap('.splan .vb[data-v="C2"]'); await tap('.splan .vb[data-v="A1"]'); await tap('.splan .sp-x');
  await tap('.splan [data-act=spfull]', 400); await tap('#spzin .vb[data-v="B6"]'); await tap('[data-act=spzoom][data-z="1"]'); await tap('[data-act=dclose]');
  await p.click('[data-act=login] >> nth=0'); await p.waitForTimeout(200); await p.click('#authf button.gold'); await p.waitForTimeout(300);
  await p.fill('[name=phone]', '123'); await p.fill('[name=pass]', '1'); await p.click('#authf button.gold'); await p.waitForTimeout(500);
  await go('#/register'); await p.click('#authf button.gold'); await p.waitForTimeout(200);
  const ph = '+90 533 ' + String(Date.now()).slice(-7);
  await p.fill('[name=fn]', 'Test'); await p.fill('[name=ln]', 'Lang'); await p.fill('[name=agency]', 'Agency'); await p.fill('[name=email]', 't@example.com'); await p.fill('[name=phone]', ph); await p.fill('[name=pass]', 'pass12'); await p.click('#authf button.gold'); await p.waitForTimeout(1200);
  const projects = await p.evaluate(() => [...new Set(Object.values(CCAPP.UK).map(u => u.pid))]);
  if (part('units')) {
  await go('#/units');
  for (const v of ['table', 'cards']) await tap(`[data-f=view] [data-v=${v}]`);
  for (const sel of await p.$$eval('[data-f=r] button[data-v]', x => x.map(b => `[data-f=r] button[data-v="${b.dataset.v}"]`))) await tap(sel, 60);
  for (const s of await p.$$eval('select[data-f]', x => x.map(e => [e.dataset.f, [...e.options].map(o => o.value)]))) for (const v of s[1]) {await p.selectOption(`select[data-f=${s[0]}]`, v).catch(() => {}); await p.waitForTimeout(60); await grab()}
  await tap('[data-act=freset]');
  for (const v of ['C2', 'A1', 'D2']) await tap(`.spcard .vb[data-v="${v}"]`);
  await tap('.spcard .sp-all'); await tap('.spcard [data-act=spfull]', 400); await tap('#spzin .vb[data-v="B2"]'); await tap('[data-act=dclose]');
  // one unit of each type + sold ones: presets, extras, typed price, schedule, mini plan
  const ids = ['A2', 'A1', 'B1', 'B4', 'C2', 'C3', 'D2', 'D1'];
  for (const id of ids) {
    await go('#/u/yl/' + id, 300);
    for (const pr of await p.$$eval('[data-act=preset]', x => x.map(b => b.dataset.id))) await tap(`[data-act=preset][data-id="${pr}"]`, 60);
    const pf = await p.$('[data-c=price]'); if (pf) {await pf.fill('420000'); await p.waitForTimeout(120); await grab()}
    await p.selectOption('[data-c=every]', '3').catch(() => {}); await p.waitForTimeout(80); await grab();
    await tap('[data-ex=first] button[data-v="0"]', 80); await tap('[data-ex=first] button[data-v="1"]', 80);
    await tap('.mp-mini', 300); await tap('[data-act=dclose]', 100);
  }
  await go('#/projects', 500); await tap('.v-projects .splan .vb[data-v="D2"]');
  await go('#/docs'); await go('#/me'); await go('#/offers'); await go('#/offer');
  }
  if (part('offer')) {
  // KP with one unit (language switch, preview, WhatsApp), then two
  for (const [i, [id, pr]] of [['C2', 'own'], ['A7', 'cash']].entries()) {
    await go('#/u/yl/' + id, 300); await tap(`[data-act=preset][data-id="${pr}"]`, 80); await p.fill('[data-c=price]', String(440000 + i * 15000)); await p.waitForTimeout(150);
    await tap('[data-act=addcalc]', 200);
    await panel(); if (i === 0) {await p.click('.drw [data-act=kp-lang][data-l="' + L + '"]').catch(() => {}); await panel(); await grab(); await send()} await shut();
  }
  await panel();
  for (const br of ['agent', 'oz']) {await p.click(`.drw [data-act=kp-brand][data-v=${br}]`); await p.waitForTimeout(250); await panel()}
  await p.click('[data-act=kp-edit]'); await p.waitForTimeout(100); await grab(); await p.click('[data-act=kp-edit]');
  await p.fill('[data-o=note]', 'note'); await p.waitForTimeout(300); await panel(); await send();
  // on a computer: the steps for every app
  await p.evaluate(() => {window.__pc = true; navigator.canShare = () => false}); for (const ch of ['telegram', 'viber', 'email', 'other']) {await p.click(`.drw [data-ch=${ch}]`); await p.waitForSelector('.snd-l'); await grab(); await p.click('[data-act=dclose]')}
  await shut();
  await go('#/offers'); await tap('[data-act=del]'); await tap('[data-act=dup]', 300);
  await go('#/me'); await tap('#proff button.gold', 300);
  }
  if (part('admin')) {
  // admin
  await go('#/admin'); await p.fill('[name=login]', LOGIN); await p.fill('[name=key]', 'bad'); await p.click('#admf button.gold'); await p.waitForTimeout(700); await grab();
  await p.fill('[name=key]', ADMIN); await p.click('#admf button.gold'); await p.waitForTimeout(900); await grab();
  for (const k of ['offers', 'sends', 'stats', 'units', 'agents']) {await tap(`[data-act=atab][data-k=${k}]`, 250);
    if (k === 'units') {for (const v of ['a', 'r', 's', 'all']) {await p.selectOption('[data-adm=st]', v).catch(() => {}); await p.waitForTimeout(100); await grab()}
      await p.fill('form.aprice[data-key="yl:B8"] input', '455000').catch(() => {}); await tap('form.aprice[data-key="yl:B8"] button', 700);
      await p.fill('form.aprice[data-key="yl:B8"] input', '').catch(() => {}); await tap('form.aprice[data-key="yl:B8"] button', 700);
      await tap('[data-act=ast][data-key="yl:B8"][data-v=r]', 700); await tap('[data-act=ast][data-key="yl:B8"][data-v=a]', 700)}}
  await tap('[data-act=areset]', 200); await p.fill('[name=np]', '1').catch(() => {}); await tap('#resetf button', 200);
  }
  await grab();
  const list = [...miss].sort();
  fs.writeFileSync(OUT + '/missing-' + L + '.json', JSON.stringify(list, null, 1));
  fs.writeFileSync(OUT + '/wa-' + L + '.txt', wa.join('\n\n=====\n\n'));
  console.log('missing', list.length, '→', OUT + '/missing-' + L + '.json');
  console.log(errs.join('\n') || 'no console errors'); await b.close();
})().catch(e => {console.error(e.message.split('\n')[0]); dump(); process.exit(1)});
