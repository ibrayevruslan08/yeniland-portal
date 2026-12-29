// With the server (backend/Code.gs running in Node via tests/mock/server.js): accounts across devices, KP sync,
// WhatsApp share, admin (agents, KP, unit statuses and prices, reset password, block, delete).
const {chromium} = require('playwright'); const fs = require('fs'), path = require('path');
const B = process.env.BASE || 'http://localhost:8765/', API = process.env.API || 'http://localhost:8790/', OUT = process.env.OUT || '/tmp/shots';
const ADMIN = process.env.ADMIN || (fs.readFileSync(path.join(__dirname, '..', 'backend', 'Code.gs'), 'utf8').match(/ADMIN_PASSWORD = '([^']*)'/) || [])[1];
const LOGIN = fs.readFileSync(path.join(__dirname, '..', 'backend', 'Code.gs'), 'utf8').match(/ADMIN_LOGIN = '([^']*)'/)[1];
const data = fs.readFileSync(path.join(__dirname, '..', 'data.js'), 'utf8').replace(/api: *'[^']*'/, "api: '" + API + "'");
fs.mkdirSync(OUT, {recursive:true});
(async () => {
  const b = await chromium.launch(); const errs = [];
  const mk = async (w = 1440) => {const c = await b.newContext({viewport:{width:w, height:900}, acceptDownloads:true, locale:'ru-RU'}); await c.route('**/data.js*', r => r.fulfill({body:data, contentType:'application/javascript'}));
    await c.addInitScript(() => {const mm = window.matchMedia.bind(window); window.matchMedia = q => q === '(pointer:coarse)' ? {matches:true} : mm(q); navigator.canShare = d => !!(d && d.files); navigator.share = async d => {window.__shared = {name:d.files[0].name, text:d.text}}});
    const p = await c.newPage(); p.on('pageerror', e => errs.push('PE ' + e.message)); p.on('console', m => {if (m.type() === 'error') errs.push('CE ' + m.text())}); return p};
  const panel = async p => {await p.waitForSelector('#drw.on .drw', {timeout:8000}); await p.waitForTimeout(150); await p.waitForFunction(() => {const e = document.querySelector('.pvb'); return e && !e.classList.contains('busy') && e.querySelectorAll('.pvs img').length}, null, {timeout:60000})};
  const send = async p => {await panel(p); await p.evaluate(() => window.__shared = null); await p.click('.drw [data-ch=whatsapp]'); await p.waitForFunction(() => window.__shared, null, {timeout:60000}); await p.waitForSelector('.snd-ok'); await p.click('[data-act=dclose]')};
  let fails = 0; const ok = (c, m) => {if (!c) fails++; console.log((c ? 'OK  ' : 'FAIL') + ' ' + m)};
  const hash = p => p.evaluate(() => location.hash);
  const A = await mk(), Bp = await mk(), Ad = await mk();
  // register on device A
  await A.goto(B + '#/register'); await A.waitForTimeout(600);
  ok(!(await A.content()).includes('Пока сервер'), 'no "server not connected" text');
  await A.fill('[name=fn]', 'Aliya'); await A.fill('[name=ln]', 'Almas'); await A.fill('[name=agency]', 'Hub Realty'); await A.fill('[name=city]', 'Алматы').catch(() => {}); await A.fill('[name=email]', 'aliya@example.com');
  await A.fill('[name=phone]', '8 775 898 76 77'); await A.fill('[name=pass]', 'pass123'); await A.click('#authf button.gold'); await A.waitForTimeout(1300);
  ok((await hash(A)) === '#/units', 'register via server');
  // duplicate on B
  await Bp.goto(B + '#/register'); await Bp.waitForTimeout(400);
  await Bp.fill('[name=fn]', 'X'); await Bp.fill('[name=ln]', 'Y'); await Bp.fill('[name=agency]', 'Y'); await Bp.fill('[name=email]', 'x@example.com'); await Bp.fill('[name=phone]', '+7 775 898 76 77'); await Bp.fill('[name=pass]', 'zzzzzz'); await Bp.click('#authf button.gold'); await Bp.waitForTimeout(900);
  ok((await Bp.textContent('#autherr')).includes('уже зарегистрирован'), 'duplicate phone rejected: ' + await Bp.textContent('#autherr'));
  // login on B (second device)
  await Bp.goto(B + '#/login'); await Bp.waitForTimeout(400);
  await Bp.fill('[name=phone]', '+77758987677'); await Bp.fill('[name=pass]', 'wrong1'); await Bp.click('#authf button.gold'); await Bp.waitForTimeout(900);
  ok((await Bp.textContent('#autherr')).includes('Неверный пароль'), 'wrong password: ' + await Bp.textContent('#autherr'));
  await Bp.fill('[name=pass]', 'pass123'); await Bp.click('[data-act=eyepass]'); ok((await Bp.getAttribute('[name=pass]', 'type')) === 'text', 'show password toggle'); await Bp.click('#authf button.gold'); await Bp.waitForTimeout(1100);
  ok((await hash(Bp)) === '#/units', 'login on second device');
  const C = await mk(); await C.goto(B + '#/login'); await C.waitForTimeout(300); await C.fill('[name=phone]', '+90 533 000 00 00'); await C.fill('[name=pass]', 'abcdef'); await C.click('#authf button.gold'); await C.waitForTimeout(800); ok((await C.textContent('#autherr')).includes('не найден'), 'unknown phone: ' + await C.textContent('#autherr'));
  // KP on A (agent types the price) + WhatsApp share (Web Share with PDF)
  await A.goto(B + '#/u/yl/C2'); await A.waitForTimeout(500); await A.click('[data-act=preset][data-id=own]'); await A.fill('[data-c=price]', '450000'); await A.waitForTimeout(150); await A.click('[data-act=addcalc]'); await send(A);
  const sh = await A.evaluate(() => window.__shared); sh.text = sh.text.replace(/[\u00a0\u202f]/g, ' '); ok(sh && sh.name.endsWith('.pdf'), 'share PDF ' + (sh && sh.name)); fs.writeFileSync(OUT + '/wa1.txt', sh.text);
  ok(/\*Юнит C2 · Duplex Villa 2\+1\*/.test(sh.text) && sh.text.includes('£ 450 000') && sh.text.includes('+77758987677'), 'WhatsApp text formatted with unit, price, agent phone');
  await A.goto(B + '#/u/yl/B8'); await A.waitForTimeout(400); await A.click('[data-act=preset][data-id=cash]'); await A.fill('[data-c=price]', '470000'); await A.waitForTimeout(150); await A.click('[data-act=addcalc]'); await panel(A);
  await A.fill('[data-o=note]', 'Обе виллы можно посмотреть на этой неделе.'); await A.waitForTimeout(1000); await send(A); await A.waitForTimeout(1500);
  fs.writeFileSync(OUT + '/wa2.txt', (await A.evaluate(() => window.__shared)).text);
  // KP visible on device B
  await Bp.goto(B + '#/offers'); await Bp.reload(); await Bp.waitForTimeout(1500); ok((await Bp.$$eval('.oc', x => x.length)) >= 1, 'KP synced to second device: ' + await Bp.$$eval('.oc', x => x.length));
  // admin
  await Ad.goto(B + '#/admin'); await Ad.waitForTimeout(400); await Ad.fill('[name=login]', LOGIN); await Ad.fill('[name=key]', 'bad'); await Ad.click('#admf button.gold'); await Ad.waitForTimeout(700); ok((await Ad.textContent('.err')).includes('Неверный'), 'admin wrong password');
  ok((await Ad.inputValue('[name=login]')) === LOGIN && !(await Ad.inputValue('[name=key]')), 'the login stays after a mistake, the password is cleared');
  await Ad.fill('[name=login]', 'nobody'); await Ad.fill('[name=key]', ADMIN); await Ad.click('#admf button.gold'); await Ad.waitForTimeout(700); ok((await Ad.textContent('.err')).includes('Неверный логин'), 'the right password with another login is refused');
  await Ad.fill('[name=login]', ' ' + LOGIN + ' '); await Ad.fill('[name=key]', ADMIN); await Ad.click('#admf button.gold'); await Ad.waitForTimeout(900);
  const t = await Ad.textContent('main'); ok(t.includes('Aliya Almas') && t.includes('aliya@example.com') && t.includes('+77758987677'), 'admin sees agent with phone and email');
  ok((await Ad.textContent('.adm-k div:nth-child(3) b')) !== '0', 'admin KP count ' + await Ad.textContent('.adm-k div:nth-child(3) b'));
  await Ad.screenshot({path:OUT + '/adm-agents.png'});
  await Ad.click('[data-act=atab][data-k=offers]'); await Ad.waitForTimeout(300); ok((await Ad.$$eval('table.adm-t tbody tr', x => x.length)) >= 1, 'admin sees all KP ' + await Ad.$$eval('table.adm-t tbody tr', x => x.length));
  ok((await Ad.textContent('main')).includes('Юнит C2'), 'admin KP list names the unit'); await Ad.screenshot({path:OUT + '/adm-offers.png'});
  await Ad.click('[data-act=atab][data-k=sends]'); await Ad.waitForTimeout(300); ok((await Ad.$$eval('.rlog>div', x => x.length)) >= 2, 'admin register of sends ' + await Ad.$$eval('.rlog>div', x => x.length));
  await Ad.click('[data-act=atab][data-k=stats]'); await Ad.waitForTimeout(300); ok((await Ad.$$eval('table.adm-t tbody tr', x => x.length)) >= 9, 'stats tab lists units'); await Ad.screenshot({path:OUT + '/adm-stats.png', fullPage:true});
  // units: status sold / reserved, then a price
  await Ad.click('[data-act=atab][data-k=units]'); await Ad.waitForTimeout(400);
  ok((await Ad.$$eval('.adm-v .vb', x => x.length)) === 42, 'admin units tab shows the site plan');
  await Ad.click('[data-act=ast][data-key="yl:A2"][data-v=s]'); await Ad.waitForTimeout(900);
  await Ad.click('[data-act=ast][data-key="yl:B1"][data-v=r]'); await Ad.waitForTimeout(900);
  ok((await Ad.getAttribute('.adm-v .vb[data-v="A2"]', 'class')).includes('st-s'), 'admin plan: unit A2 turns red');
  await Ad.fill('form.aprice[data-key="yl:A7"] input', '465000'); await Ad.click('form.aprice[data-key="yl:A7"] button'); await Ad.waitForTimeout(1000);
  ok((await Ad.inputValue('form.aprice[data-key="yl:A7"] input')) === '465000', 'admin saved price for unit A7');
  await Ad.screenshot({path:OUT + '/adm-units.png', fullPage:true});
  await Bp.goto(B + '#/units'); await Bp.reload(); await Bp.waitForTimeout(1600);
  const st = await Bp.evaluate(() => [CCAPP.UK['yl:A2'].st, CCAPP.UK['yl:B1'].st, CCAPP.UK['yl:A7'].price]);
  ok(st[0] === 's' && st[1] === 'r', 'agent sees A2 sold and B1 reserved: ' + st.join(','));
  ok(st[2] === 465000, 'agent sees the admin price of A7: ' + st[2]);
  ok((await Bp.getAttribute('.spcard .vb[data-v="A2"]', 'class')).includes('st-s'), 'agent plan shows A2 red');
  await Bp.goto(B + '#/u/yl/A2'); await Bp.waitForTimeout(400); ok(!(await Bp.$('[data-act=addcalc]')), 'sold unit cannot be added to KP');
  await Bp.goto(B + '#/u/yl/A7'); await Bp.waitForTimeout(400); ok((await Bp.textContent('.main')).replace(/[\u00a0\u202f]/g, ' ').includes('465 000') && !!(await Bp.$('[data-act=addcalc]')), 'A7 shows the admin price and can go to KP');
  // revert
  await Ad.click('[data-act=ast][data-key="yl:A2"][data-v=a]'); await Ad.waitForTimeout(900); await Ad.click('[data-act=ast][data-key="yl:B1"][data-v=a]'); await Ad.waitForTimeout(900);
  await Ad.fill('form.aprice[data-key="yl:A7"] input', ''); await Ad.click('form.aprice[data-key="yl:A7"] button'); await Ad.waitForTimeout(1000);
  await Bp.goto(B + '#/units'); await Bp.reload(); await Bp.waitForTimeout(1600);
  const st2 = await Bp.evaluate(() => [CCAPP.UK['yl:A2'].st, CCAPP.UK['yl:B1'].st, CCAPP.UK['yl:A7'].price || 0]); ok(st2[0] === 'a' && st2[1] === 'a' && st2[2] === 240414, 'back to "Свободен" and the price-list price: ' + st2.join(','));
  // reset password
  await Ad.click('[data-act=atab][data-k=agents]'); await Ad.waitForTimeout(200); await Ad.click('[data-act=areset]'); await Ad.fill('[name=np]', 'newpass9'); await Ad.click('#resetf button'); await Ad.waitForTimeout(900);
  await Bp.click('[data-act=logout]').catch(() => {}); await Bp.goto(B + '#/login'); await Bp.waitForTimeout(300); await Bp.fill('[name=phone]', '+7 775 898 7677'); await Bp.fill('[name=pass]', 'newpass9'); await Bp.click('#authf button.gold'); await Bp.waitForTimeout(1000);
  ok((await hash(Bp)) === '#/units', 'login with password set by manager');
  // block / unblock
  await Ad.click('[data-act=ablock]'); await Ad.waitForTimeout(900); await A.reload(); await A.waitForTimeout(1600); ok((await hash(A)) === '#/', 'blocked agent signed out');
  const E = await mk(); await E.goto(B + '#/login'); await E.waitForTimeout(300); await E.fill('[name=phone]', '+77758987677'); await E.fill('[name=pass]', 'newpass9'); await E.click('#authf button.gold'); await E.waitForTimeout(900); ok((await E.textContent('#autherr')).length > 0, 'blocked agent cannot log in: ' + await E.textContent('#autherr'));
  await Ad.click('[data-act=ablock]'); await Ad.waitForTimeout(900);
  await E.click('#authf button.gold'); await E.waitForTimeout(1000); ok((await hash(E)) === '#/units', 'unblocked agent logs in');
  // agency logo synced across devices
  await Bp.goto(B + '#/me'); await Bp.waitForTimeout(300); await Bp.setInputFiles('#logof', path.join(__dirname, '..', 'img', 'yl-icon.png')); await Bp.waitForTimeout(1300);
  const D2 = await mk(); await D2.goto(B + '#/login'); await D2.waitForTimeout(300); await D2.fill('[name=phone]', '+77758987677'); await D2.fill('[name=pass]', 'newpass9'); await D2.click('#authf button.gold'); await D2.waitForTimeout(1000);
  ok(await D2.evaluate(() => !!(JSON.parse(localStorage.getItem('yl-me')).logo)), 'agency logo available on another device');
  // delete agent (two clicks)
  const R = await mk(); await R.goto(B + '#/register'); await R.waitForTimeout(400); await R.fill('[name=fn]', 'Test'); await R.fill('[name=ln]', 'Delete'); await R.fill('[name=agency]', 'Z'); await R.fill('[name=email]', 'z@example.com'); await R.fill('[name=phone]', '+90 533 999 88 77'); await R.fill('[name=pass]', 'zzzzzz'); await R.click('#authf button.gold'); await R.waitForTimeout(1200);
  await Ad.click('[data-act=aload]'); await Ad.waitForTimeout(900); const n1 = await Ad.$$eval('table.adm-t tbody tr', x => x.length);
  await Ad.click('tr:has-text("Test Delete") [data-act=adel]'); await Ad.click('tr:has-text("Test Delete") [data-act=adel]'); await Ad.waitForTimeout(1000); ok((await Ad.$$eval('table.adm-t tbody tr', x => x.length)) === n1 - 1, 'delete agent');
  await R.goto(B + '#/admin'); await R.reload(); await R.waitForTimeout(1200); ok(await R.evaluate(() => location.hash === '#/admin' && !localStorage.getItem('yl-me') && !!document.querySelector('[name=key]')), "deleted agent's browser: session cleared, admin page stays open");
  await R.goto(B + '#/units'); await R.reload(); await R.waitForTimeout(600); ok(await R.evaluate(() => location.hash !== '#/admin'), 'deleted agent: portal still opens');
  await Ad.setViewportSize({width:390, height:844}); await Ad.waitForTimeout(300); const aw = await Ad.evaluate(() => document.documentElement.scrollWidth); ok(aw <= 392, 'admin mobile width ' + aw);
  await Ad.click('[data-act=atab][data-k=units]'); await Ad.waitForTimeout(300); const aw2 = await Ad.evaluate(() => document.documentElement.scrollWidth); ok(aw2 <= 392, 'admin units tab mobile width ' + aw2); await Ad.screenshot({path:OUT + '/adm-m.png', fullPage:true});
  const seen = errs.filter(e => !/net::|currency-api/.test(e)); // the rates host may be closed where the tests run
  console.log(seen.join('\n') || 'no console errors'); if (seen.length) fails++;
  console.log(fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails ? 1 : 0);
})();
