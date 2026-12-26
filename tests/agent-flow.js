// Agent journey without a server (data.js api empty): registration, login, filters, site plan, every unit page,
// calculator with a typed price, KP, PDF in both brands, WhatsApp, offers, profile logo, project page, docs, mobile.
const {chromium} = require('playwright'); const fs = require('fs'), path = require('path');
// local mode: the copy of data.js served to the test has no server URL, so accounts stay in the browser
const data = fs.readFileSync(path.join(__dirname, '..', 'data.js'), 'utf8').replace(/api: *'[^']*'/, "api: ''");
const B = process.env.BASE || 'http://localhost:8765/', OUT = process.env.OUT || '/tmp/shots';
fs.mkdirSync(OUT, {recursive:true});
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({viewport:{width:1440, height:900}, acceptDownloads:true, locale:'ru-RU'});
  await ctx.route('**/data.js*', r => r.fulfill({body:data, contentType:'application/javascript'})); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push('PE ' + e.message)); pg.on('console', m => {if (m.type() === 'error') errs.push('CE ' + m.text())});
  pg.on('requestfailed', r => {if (!/fonts\.(googleapis|gstatic)/.test(r.url())) errs.push('RF ' + r.url())});
  pg.on('response', r => {if (r.status() >= 400) errs.push('HTTP ' + r.status() + ' ' + r.url())});
  const panel = async () => {await pg.waitForSelector('#drw.on .drw', {timeout:8000}); await pg.waitForTimeout(150); await pg.waitForFunction(() => {const e = document.querySelector('.pvb'); return e && !e.classList.contains('busy') && e.querySelectorAll('.pvs img').length}, null, {timeout:120000})};
  const shut = async () => {await pg.click('.drw header [data-act=kp-close]'); await pg.waitForTimeout(400)};
  let fails = 0; const ok = (c, m) => {if (!c) fails++; console.log((c ? 'OK  ' : 'FAIL') + ' ' + m)};
  const hash = () => pg.evaluate(() => location.hash);
  await pg.goto(B); await pg.waitForTimeout(800);
  ok(!(await pg.content()).includes('Пока сервер'), 'no "server not connected" text');
  // public landing: site plan with 42 units, no prices
  ok((await pg.$$eval('.splan .vb', x => x.length)) === 42, 'landing plan: 42 unit badges');
  await pg.click('.splan .vb[data-v="C2"]'); await pg.waitForTimeout(250);
  ok(await pg.isVisible('.splan .sp-card'), 'click on unit C2 opens its card');
  ok(!/£\s?\d/.test(await pg.textContent('.splan')), 'no prices on the public plan');
  // registration validation
  await pg.click('[data-act=reg] >> nth=0'); await pg.waitForTimeout(300);
  await pg.click('#authf button.gold'); ok((await pg.textContent('#autherr')).length > 0, 'empty registration shows error: ' + await pg.textContent('#autherr'));
  await pg.fill('[name=fn]', 'Иван'); await pg.fill('[name=ln]', 'Сидоров'); await pg.fill('[name=agency]', 'Sun Realty'); await pg.fill('[name=phone]', '+90 533 111 22 33'); await pg.fill('[name=pass]', 'secret12');
  await pg.click('#authf button.gold'); await pg.waitForTimeout(300); const e2 = (await pg.textContent('#autherr')).toLowerCase(); ok(e2.includes('почт') || e2.includes('email'), 'email required: ' + e2);
  await pg.fill('[name=email]', 'ivan@example.com'); await pg.click('#authf button.gold'); await pg.waitForTimeout(800);
  ok((await hash()) === '#/units', 'after registration -> units');
  // logout / wrong pass / login
  await pg.click('[data-act=logout]'); await pg.waitForTimeout(400); ok(await pg.isVisible('.hero2, .hero'), 'logout -> landing');
  await pg.click('[data-act=login] >> nth=0'); await pg.fill('[name=phone]', '+905331112233'); await pg.fill('[name=pass]', 'wrongpass'); await pg.click('#authf button.gold'); await pg.waitForTimeout(400);
  ok((await pg.textContent('#autherr')).includes('Неверный'), 'wrong password rejected');
  await pg.fill('[name=pass]', 'secret12'); await pg.click('#authf button.gold'); await pg.waitForTimeout(600); ok((await hash()) === '#/units', 'login works');
  // KPI, filters, site plan inside the portal
  ok(await pg.isVisible('.kpis'), 'KPI tiles visible');
  const cnt = async () => parseInt(await pg.textContent('.cnt'));
  const nFree = await pg.evaluate(() => CCAPP.UNITS.filter(u => u.st === 'a').length);
  ok((await cnt()) === nFree, 'count = free units ' + nFree);
  for (const [v, rooms] of [['1+0', '1+0'], ['1+1', '1+1'], ['2+1', '2+1'], ['3+1', '3+1']]) {
    await pg.click(`[data-f=r] button[data-v="${v}"]`); await pg.waitForTimeout(150);
    const exp = await pg.evaluate(r => CCAPP.UNITS.filter(u => u.st === 'a' && u.rooms === r).length, rooms);
    ok((await cnt()) === exp, 'filter ' + v + ': ' + exp);
  }
  await pg.click('[data-f=r] button[data-v=all]'); await pg.waitForTimeout(100);
  await pg.selectOption('[data-f=st]', 'all'); await pg.waitForTimeout(200); ok((await cnt()) === 42, 'all statuses: 42 units');
  await pg.selectOption('[data-f=st]', 's'); await pg.waitForTimeout(200); ok((await cnt()) === await pg.evaluate(() => CCAPP.UNITS.filter(u => u.st === 's').length), 'sold filter');
  await pg.selectOption('[data-f=st]', 'all'); await pg.selectOption('[data-f=sort]', 'total'); await pg.waitForTimeout(200);
  const plots = await pg.$$eval('.uc', x => x.map(e => e.textContent)); ok(plots.length === 42, 'sort by area keeps 42 cards');
  await pg.click('[data-f=view] [data-v=table]'); await pg.waitForTimeout(200); ok((await pg.$$eval('.utab tbody tr', x => x.length)) === 42, 'table view 42 rows');
  await pg.click('[data-f=view] [data-v=cards]'); await pg.selectOption('[data-f=st]', 'a'); await pg.selectOption('[data-f=sort]', 'no'); await pg.waitForTimeout(200);
  ok((await pg.$$eval('.side-v .sv', x => x.length)) === 42, 'sidebar shows 42 unit squares');
  ok((await pg.$$eval('.spcard .vb', x => x.length)) === 42, 'portal plan: 42 badges');
  for (const [v, st] of await pg.evaluate(() => CCAPP.UNITS.map(u => [u.blk, u.st]))) {
    const c = await pg.getAttribute(`.spcard .vb[data-v="${v}"]`, 'class'); if (!c.includes('st-' + st)) ok(false, 'badge ' + v + ' status ' + c);
  }
  ok(true, 'badge colours follow statuses');
  await pg.click('.spcard .vb[data-v="B7"]'); await pg.waitForTimeout(250);
  ok((await pg.textContent('.spcard .sp-card h3')).includes('Юнит B7'), 'click on B7 opens unit B7 card');
  await pg.click('.spcard .sp-card [data-act=tocalc]'); await pg.waitForTimeout(600);
  ok((await hash()) === '#/u/yl/B7' && await pg.isVisible('#calc'), 'card "Расчёт и КП" -> unit B7 calculator');
  await pg.goto(B + '#/units'); await pg.waitForTimeout(400);
  await pg.click('.spcard [data-act=spfull]'); await pg.waitForTimeout(500); ok(await pg.isVisible('.dlg.spzd'), 'fullscreen plan opens');
  const vis = await pg.$eval('#spzin .sp-map', e => e.getBoundingClientRect().height); ok(vis > 300, 'fullscreen plan has height ' + Math.round(vis));
  await pg.click('#spzin .vb[data-v="A7"]'); await pg.waitForTimeout(200); ok((await pg.textContent('#spzi')).includes('Юнит A7'), 'fullscreen: unit A7 info');
  await pg.click('[data-act=spzoom][data-z="1"]'); await pg.click('[data-act=spzoom][data-z="1"]'); await pg.waitForTimeout(200);
  const tf = await pg.$eval('#spzin', e => e.style.transform); ok(/scale\((1\.[5-9]|[2-9])/.test(tf), 'zoom in ' + tf);
  await pg.click('[data-act=spzoom][data-z="0"]'); await pg.waitForTimeout(100); ok(/scale\(1\)/.test(await pg.$eval('#spzin', e => e.style.transform)), 'zoom reset');
  await pg.screenshot({path:OUT + '/a-plan-full.png'}); await pg.click('[data-act=dclose]'); await pg.waitForTimeout(200);
  // every unit page
  const keys = await pg.evaluate(() => CCAPP.UNITS.map(u => u.key)); const bad = [];
  for (const k of keys) {
    const [pid, id] = k.split(':'); await pg.goto(B + '#/u/' + pid + '/' + encodeURIComponent(id)); await pg.waitForTimeout(120);
    const t = await pg.evaluate(() => ({calc:!!document.querySelector('#calc .sumbox'), imgs:document.querySelectorAll('.gal .g').length, mini:Math.round((document.querySelector('.mp-mini .sp-map') || {getBoundingClientRect:() => ({width:0})}).getBoundingClientRect().width), bad:/NaN|undefined|Infinity|null/.test(document.querySelector('.main').innerText)}));
    if (!t.calc || !t.imgs || t.mini < 200 || t.bad) bad.push(k + JSON.stringify(t));
  }
  ok(!bad.length, 'all ' + keys.length + ' unit pages render (gallery, calculator, mini plan) ' + bad.join(';'));
  const sk = await pg.evaluate(() => CCAPP.UNITS.find(u => u.st === 's').key);
  await pg.goto(B + '#/u/yl/' + sk.split(':')[1]); await pg.waitForTimeout(200); ok(!(await pg.$('[data-act=addcalc]')), 'sold unit cannot be added');
  // calculator: no developer price -> the agent types one
  await pg.goto(B + '#/u/yl/C2'); await pg.waitForTimeout(300);
  const hasPrice = await pg.evaluate(() => !!CCAPP.UNITS.find(u => u.id === 'C2').price);
  if (!hasPrice) {await pg.click('[data-act=addcalc]'); await pg.waitForSelector('.drw [data-kprice]'); ok(await pg.isVisible('.pv-no'), 'no price yet -> the panel asks for it'); await pg.click('.drw [data-act=kp-rm]'); await pg.waitForTimeout(300); if (await pg.$('.drw header [data-act=kp-close]')) await shut()}
  for (const id of await pg.$$eval('[data-act=preset]', x => x.map(e => e.dataset.id))) {
    await pg.click('[data-act=preset][data-id=' + id + ']'); await pg.waitForTimeout(100); ok(!(await pg.textContent('#calc')).match(/NaN|undefined|Infinity/), 'preset ' + id + ' without price: no NaN');
  }
  await pg.click('[data-act=preset][data-id=own]'); await pg.waitForTimeout(100);
  await pg.fill('[data-c=price]', '450000'); await pg.waitForTimeout(150);
  ok((await pg.textContent('.sumbox .big b')).replace(/\D/g, '') === '450000', 'typed price -> total £450 000');
  ok((await pg.$$eval('.sched tbody tr', x => x.length)) > 10, 'schedule visible and open: ' + await pg.$$eval('.sched tbody tr', x => x.length) + ' rows');
  const n0 = await pg.inputValue('[data-c=n]');
  await pg.selectOption('[data-c=every]', '3'); await pg.waitForTimeout(150);
  const n1 = await pg.inputValue('[data-c=n]'); ok(Number(n1) === Math.round(Number(n0) / 3), 'monthly -> quarterly keeps the term: ' + n0 + ' -> ' + n1);
  await pg.selectOption('[data-c=every]', '1'); await pg.waitForTimeout(150); ok((await pg.inputValue('[data-c=n]')) === n0, 'back to monthly: ' + n0);
  await pg.fill('[data-c=disc]', '10000'); await pg.waitForTimeout(100); ok((await pg.textContent('.sumbox')).includes('скидка'), 'discount applied');
  await pg.fill('[data-c=price]', ''); await pg.waitForTimeout(100); ok(!(await pg.textContent('#calc')).match(/NaN|Infinity/), 'empty price no NaN');
  await pg.fill('[data-c=price]', '450000'); await pg.fill('[data-c=disc]', '0'); await pg.waitForTimeout(100);
  await pg.click('[data-act=addcalc]'); await panel(); ok(true, 'adding from the calculator opens the panel'); await shut();
  await pg.goto(B + '#/u/yl/A7'); await pg.waitForTimeout(300); await pg.click('[data-act=preset][data-id=cash]'); await pg.fill('[data-c=price]', '465000'); await pg.waitForTimeout(150); await pg.click('[data-act=addcalc]'); await pg.waitForTimeout(300); await shut();
  // offer
  await pg.goto(B + '#/offer'); await panel(); ok((await pg.$$eval('.ku', x => x.length)) === 2, 'offer has 2 units');
  ok((await pg.textContent('.ku >> nth=0')).includes('C2'), 'offer item named "Юнит C2"');
  await pg.fill('[data-o=note]', 'Резиденция у моря, бассейн 630 м².'); await panel(); await pg.screenshot({path:OUT + '/a-offer.png'});
  for (const brand of ['oz', 'agent']) {
    await pg.click('[data-act=kp-brand][data-v=' + brand + ']'); await pg.waitForTimeout(300);
    const dl = pg.waitForEvent('download', {timeout:120000}); await pg.click('[data-act=kp-pdf]'); const d = await dl; await d.saveAs(OUT + '/kp-' + brand + '.pdf');
    ok(/^[\x20-\x7e]+\.pdf$/.test(d.suggestedFilename()), 'pdf ' + brand + ' ' + d.suggestedFilename());
    const raw = fs.readFileSync(OUT + '/kp-' + brand + '.pdf', 'latin1'); ok(raw.startsWith('%PDF') && raw.length > 200000, 'pdf ' + brand + ' size ' + Math.round(raw.length / 1024) + ' KB');
  }
  await panel(); await pg.click('[data-act=kp-view]'); await pg.waitForSelector('.pv-p img'); ok(true, 'full-size pages ' + await pg.$$eval('.pv-p img', x => x.length)); await pg.click('[data-act=dclose]');
  // whatsapp on a computer (no «Share» menu): download + wa.me link
  const dl2 = pg.waitForEvent('download', {timeout:120000}); await pg.click('.drw [data-ch=whatsapp]'); await dl2;
  ok(await pg.isVisible('.snd a[href^="https://wa.me/?text="]'), 'whatsapp dialog with wa.me link');
  const wa = decodeURIComponent((await pg.getAttribute('.snd a[href^="https://wa.me/?text="]', 'href')).split('text=')[1]); ok(/\*Юнит C2/.test(wa) && wa.includes('450') && wa.includes('Иван'), 'WhatsApp text: unit, price, agent');
  ok(!/NaN|undefined/.test(wa), 'WhatsApp text clean'); await pg.click('[data-act=dclose]'); await shut();
  // offers list
  await pg.goto(B + '#/offers'); await pg.waitForTimeout(300); const o0 = await pg.$$eval('.oc', x => x.length); ok(o0 === 1, 'saved offers ' + o0);
  await pg.click('[data-act=dup]'); await panel(); await shut(); ok((await pg.$$eval('.oc', x => x.length)) === 2, 'duplicate saved');
  await pg.click('.oc:nth-child(1) [data-act=del]'); await pg.click('.oc:nth-child(1) [data-act=del]'); await pg.waitForTimeout(300); ok((await pg.$$eval('.oc', x => x.length)) === 1, 'delete needs two clicks');
  await pg.click('[data-act=open]'); await panel(); ok((await pg.$$eval('.ku', x => x.length)) === 2, 'open offer');
  await pg.click('[data-act=newkp]'); await pg.waitForTimeout(300); ok((await pg.evaluate(() => location.hash)) === '#/units' && !(await pg.$('.pill')), 'new empty KP');
  // profile + agency logo
  await pg.goto(B + '#/me'); await pg.waitForTimeout(300); await pg.fill('[name=role]', 'Эксперт'); await pg.click('#proff button.gold'); await pg.waitForTimeout(300);
  await pg.setInputFiles('#logof', path.join(__dirname, '..', 'img', 'yl-icon.png')); await pg.waitForTimeout(800); ok(await pg.isVisible('.lp img'), 'agency logo uploaded');
  // project page, docs, lightbox
  await pg.goto(B + '#/projects'); await pg.waitForTimeout(400); const pt = await pg.textContent('.main');
  ok((await pg.$$eval('.vtab tbody tr', x => x.length)) === 42 && !/NaN|undefined/.test(pt), 'project page: 42 units table');
  ok((await pg.$$eval('.v-projects .splan .vb', x => x.length)) === 42, 'project page: site plan');
  ok((await pg.$$eval('.vt', x => x.length)) >= 4, 'project page: four unit types');
  ok((await pg.textContent('.main')).includes('Доходность'), 'project page: rental yield section');
  await pg.click('.vt-ph >> nth=0'); await pg.waitForTimeout(300); ok(await pg.isVisible('#lbimg'), 'lightbox opens'); await pg.keyboard.press('ArrowRight'); await pg.keyboard.press('Escape');
  await pg.goto(B + '#/docs'); await pg.waitForTimeout(300); const dt = await pg.textContent('.main');
  ok(dt.includes('Google') && (await pg.$$eval('.main a[href*="drive.google.com"]', x => x.length)) >= 6, 'docs page with Drive links');
  ok(!/HDI|Smart Home Package|Peace Construction/.test(dt), 'docs page has no supplier quotes');
  // single unit agent PDF with logo
  await pg.goto(B + '#/u/yl/B8'); await pg.waitForTimeout(300); await pg.fill('[data-c=price]', '440000'); await pg.waitForTimeout(150); await pg.click('[data-act=addcalc]');
  await panel(); await pg.click('[data-act=kp-brand][data-v=agent]'); await pg.waitForTimeout(200);
  const dl3 = pg.waitForEvent('download', {timeout:120000}); await pg.click('[data-act=kp-pdf]'); await (await dl3).saveAs(OUT + '/kp-single-agent.pdf'); ok(true, 'single-unit agent PDF');
  await pg.click('[data-act=kp-view]'); await pg.waitForSelector('.pv-p img', {timeout:120000});
  const pv = await pg.$$eval('.pv-p img', x => x.map(i => i.src)); fs.writeFileSync(OUT + '/pv-agent.json', JSON.stringify(pv)); await pg.click('[data-act=dclose]');
  await pg.reload(); await pg.waitForTimeout(600); ok((await pg.$$eval('.ku', x => x.length)) === 1, 'draft and the open panel persist after reload');
  // mobile
  const m = await ctx.newPage(); await m.setViewportSize({width:390, height:844}); m.on('pageerror', e => errs.push('M PE ' + e.message));
  await m.goto(B + '#/units'); await m.waitForTimeout(600);
  await m.click('[data-act=menu]'); await m.waitForTimeout(400); ok(await m.evaluate(() => document.querySelector('#side').classList.contains('open')), 'mobile menu opens');
  await m.click('#side nav a[href="#/projects"]'); await m.waitForTimeout(400); ok(!(await m.evaluate(() => document.querySelector('#side').classList.contains('open'))), 'mobile menu closes after navigation');
  for (const r of ['#/units', '#/u/yl/C2', '#/u/yl/A2', '#/u/yl/D2', '#/offer', '#/offers', '#/docs', '#/me', '#/projects']) {await m.goto(B + r); await m.waitForTimeout(350); const w = await m.evaluate(() => document.documentElement.scrollWidth); ok(w <= 392, 'mobile width ' + r + ' ' + w)}
  await m.goto(B + '#/units'); await m.waitForTimeout(300); await m.screenshot({path:OUT + '/m-units.png'});
  await m.click('.spcard .vb[data-v="B8"]'); await m.waitForTimeout(400); ok(await m.isVisible('.spcard .sp-card'), 'mobile: tap on unit B8 opens card');
  await m.goto(B + '#/offer'); await m.waitForTimeout(300); await m.screenshot({path:OUT + '/m-offer.png', fullPage:true}); await m.click('.drw header [data-act=kp-close]'); await m.waitForTimeout(400);
  await m.click('[data-act=menu]'); await m.waitForTimeout(300); await m.click('[data-act=logout]').catch(() => {});
  await m.goto(B); await m.waitForTimeout(500); const lw = await m.evaluate(() => document.documentElement.scrollWidth); ok(lw <= 392, 'mobile landing width ' + lw); await m.screenshot({path:OUT + '/m-land.png', fullPage:true});
  const seen = errs.filter(e => !/net::|currency-api/.test(e)); // the rates host may be closed where the tests run
  console.log(seen.join('\n') || 'no console errors'); if (seen.length) fails++;
  console.log(fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails ? 1 : 0);
})();
