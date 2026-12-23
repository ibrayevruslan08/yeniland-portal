/* YeniLand (Yeni Group × Nexa) agent portal */
(() => {
'use strict';
const D = window.CC;
const I18 = window.CCI18N || {LANGS:[['ru', 'Русский', 'RU']], tr:s => s, lang:'ru', watch(){}, set(){}};
const PC = v => I18.pct ? I18.pct(v) : String(v).replace('.', ',') + '%';
/* currency of the offer: fx.js */
const FX = window.KPFX || {init(){}, box:() => '', attr:() => '', wa:s => s};
const kpLang = () => (OFFER && OFFER.lang) || I18.lang;
const langSel = (cls = '') => I18.LANGS.length > 1 ? `<label class="lsel ${cls}" data-notr><span class="sr">Language</span><select data-lang aria-label="Language">${I18.LANGS.map(([k, n, c]) => `<option value="${k}"${I18.lang === k ? ' selected' : ''}>${c}</option>`).join('')}</select></label>` : '';
const langHtml = (cls = '') => I18.LANGS.length > 1 ? `<div class="lng ${cls}" data-notr role="group" aria-label="Language">${I18.LANGS.map(([k, n, c]) => `<button type="button" data-act="lang" data-l="${k}" title="${n}" aria-pressed="${I18.lang === k}">${c}</button>`).join('')}</div>` : '';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const num = v => {const n = parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.')); return isFinite(n) ? n : 0};
const money = n => '£\u202f' + Math.round(n || 0).toLocaleString('ru-RU');
const m2 = n => n ? String(n).replace('.', ',') + '\u202fм²' : '';
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => ymd(new Date());
const fdate = s => {if (!s) return ''; const [y, m, d] = s.slice(0, 10).split('-'); return (d ? d + '.' : '') + m + '.' + y};
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const img = (n, s) => n ? (n.includes('/') ? n : 'img/' + n + (s ? '-s' : '') + '.jpg') : '';
const plural = (n, a, b, c) => {n = Math.abs(n) % 100; const d = n % 10; return n > 10 && n < 20 ? c : d > 1 && d < 5 ? b : d === 1 ? a : c};
const store = {
  get(k, d) {try {const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v)} catch (e) {return d}},
  set(k, v) {try {localStorage.setItem(k, JSON.stringify(v)); return true} catch (e) {return false}},
  del(k) {try {localStorage.removeItem(k)} catch (e) {}}
};
const toast = (s, ms = 2600) => {const e = $('#toast'); e.textContent = s; e.hidden = false; clearTimeout(e._t); e._t = setTimeout(() => e.hidden = true, ms)};
const IC = {
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  doc:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M16 15v3"/>',
  folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  out:'<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', check:'<path d="M5 12l5 5 9-10"/>', x:'<path d="M6 6l12 12M18 6L6 18"/>',
  pdf:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 11v6M9 14l3 3 3-3"/>',
  wa:'<path d="M4 20l1.3-4A8 8 0 1 1 8 19z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-2-2l.8-1-1-2z"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  pin:'<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>', back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  play:'<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5 3.5-5 3.5z"/>', tour:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>', sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  full:'<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', img:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>'
};
const ic = n => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || '') + '</svg>';

/* ---------- data ---------- */
const PJ = Object.fromEntries(D.projects.map(p => [p.id, p]));
const TY = {}; D.projects.forEach(p => p.types.forEach(t => TY[p.id + ':' + t.id] = t));
D.projects.forEach(p => p.units.forEach(u => {u.st0 = u.st; u.pr0 = u.price || 0}));
const UNITS = D.projects.flatMap(p => p.units.map(u => ({...u, pid:p.id, key:p.id + ':' + u.id})));
const UK = Object.fromEntries(UNITS.map(u => [u.key, u]));
const typeOf = u => TY[u.pid + ':' + u.t] || {name:'', cat:'', ext:[], int:[], plans:[], feat:[]};
const sid = u => /^\d+$/.test(u.id) ? '№ ' + u.id : u.id.replace(/^\d-/, '');
const ulabel = u => (u.label || ('№ ' + u.id));
const phName = u => u.ph && PJ[u.pid].phases ? PJ[u.pid].phases[u.ph] : '';
const area = u => u.gross || u.net;
const usable = u => u.total && u.total > (area(u) || 0) + 1 ? u.total : 0;
const VN = u => 'Юнит ' + u.id;
const uname = u => VN(u) + ' · ' + typeOf(u).name;
const kindOf = u => u.kind || typeOf(u).cat;
const cover = u => {const t = typeOf(u); const n = parseInt(String(u.id).replace(/\D+/g, '').slice(-3)) || 0; return t.ext.length ? t.ext[n % t.ext.length] : PJ[u.pid].hero};
const realFor = u => !!(typeOf(u).real && typeOf(u).real.length);
const ST = {a:'Свободен', r:'Резерв', s:'Продан', n:'Скоро в продаже'};
/* natural order of unit ids: A1, A2 … A10, B1 … */
const ncmp = (a, b) => String(a).localeCompare(String(b), 'en', {numeric:true});
/* unit areas in one line: living, terraces, roof garden, garden, parking, storage */
const uparts = u => [u.ter ? 'терраса ' + m2(u.ter) : '', u.roof ? 'сад на крыше ' + m2(u.roof) : '', u.gar ? 'сад ' + m2(u.gar) : '', u.park ? 'парковка ' + m2(u.park) : '', u.dep ? 'кладовая ' + m2(u.dep) : ''].filter(Boolean);
const CAT = [['all', 'Все юниты'], ['1+0', 'Студии 1+0'], ['1+1', 'Квартиры 1+1'], ['2+1', 'Дуплексы 2+1'], ['3+1', 'Дуплексы 3+1']];
const catOk = (u, r) => r === 'all' || (r === 'big' ? parseInt(u.rooms) >= 4 : u.rooms === r);
const avail = p => p.units.filter(u => u.st === 'a');
const fromPrice = us => us.length ? (minPrice(us) ? 'от ' + money(minPrice(us)) : 'цена по запросу') : 'Распродан';
const plansOf = pid => ((PJ[pid] && PJ[pid].plans) || D.plans.map(x => x.id)).map(id => PLANS[id]).filter(Boolean);
const minPrice = us => {const p = us.map(u => u.price).filter(Boolean); return p.length ? Math.min(...p) : 0};

/* ---------- payment calculator ---------- */
const PLANS = Object.fromEntries(D.plans.map(p => [p.id, p]));
const addM = (d, n) => new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), 28));
const MON = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const MONF = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
const dmy = d => pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear();
const monthsBetween = (a, b) => (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();
function defPlan(id, pid){const P = PLANS[id] || D.plans[0]; const p = {...P.p, id:P.id, disc:0, start:today()}; if (p.keys && !p.keysDate) {const pk = pid && PJ[pid] && PJ[pid].keys; if (pk && pk > today().slice(0, 7)) p.keysDate = pk; else {const k = addM(new Date(), 12); p.keysDate = k.getFullYear() + '-' + pad(k.getMonth() + 1)}} return p}
const planFor = u => defPlan((plansOf(u.pid)[0] || D.plans[0]).id, u.pid);
function schedule(price, p){
  p = p || defPlan(); price = Math.max(0, num(price));
  const disc = Math.min(price, Math.max(0, num(p.disc))), net = price - disc;
  const start = p.start ? new Date(p.start + 'T12:00:00') : new Date();
  const rows = [];
  const dep = Math.min(net, Math.max(0, num(p.dep)));
  const downPct = Math.min(100, Math.max(0, num(p.down)));
  const downTotal = Math.max(dep, net * downPct / 100);
  if (dep > 0) rows.push({d:start, l:'Депозит (бронирование)', a:dep, k:'dep'});
  const downD = addM(start, Math.max(0, num(p.downIn)));
  const downN = downPct >= 100 ? 1 : Math.max(1, Math.round(num(p.downN) || 1));
  if (downTotal - dep > 0.5) {
    if (downN > 1) for (let i = 0; i < downN; i++) rows.push({d:addM(downD, i), l:'Первый взнос, часть ' + (i + 1) + ' из ' + downN, a:(downTotal - dep) / downN, k:'down'});
    else rows.push({d:downD, l:downPct >= 100 ? 'Оплата остатка' : 'Первый взнос до ' + downPct + '%', a:downTotal - dep, k:'down'});
  }
  const base = addM(downD, downN - 1);
  let rest = net - downTotal; const every = Math.max(1, num(p.every) || 1);
  const mk = Math.max(0, num(p.mk)); const markup = rest * mk / 100; rest += markup;
  let keysD = null, n1 = 0, n2 = 0;
  if (rest > 0.5) {
    if (p.keys && p.keysDate) {
      keysD = new Date(p.keysDate + '-15T12:00:00');
      const pre = Math.min(rest, (net + markup) * Math.max(0, num(p.keysShare)) / 100); const post = rest - pre;
      n1 = Math.max(1, Math.floor(monthsBetween(base, keysD) / every));
      for (let i = 1; i <= n1; i++) rows.push({d:addM(base, i * every), l:'Взнос ' + i + ' из ' + n1 + ' до ключей', a:pre / n1, k:'pre'});
      n2 = Math.max(post > 0.5 ? 1 : 0, Math.round(num(p.after)));
      for (let i = 1; i <= n2; i++) rows.push({d:addM(keysD, i * every), l:'Взнос ' + i + ' из ' + n2 + ' после ключей', a:post / n2, k:'post'});
    } else {
      n1 = Math.max(1, Math.round(num(p.n)));
      for (let i = 1; i <= n1; i++) rows.push({d:addM(base, i * every), l:'Взнос ' + i + ' из ' + n1, a:rest / n1, k:'inst'});
    }
  }
  rows.sort((a, b) => a.d - b.d);
  let cum = 0; const total = net + markup;
  rows.forEach(r => {cum += r.a; r.cum = cum; r.left = Math.max(0, total - cum); r.pct = total ? cum / total * 100 : 0});
  const inst = rows.filter(r => ['inst', 'pre', 'post'].includes(r.k));
  const last = rows.length ? rows[rows.length - 1].d : start;
  return {price, disc, net, markup, total, dep, downTotal, downPct, downN, rows, inst, perInst:inst.length ? inst[0].a : 0, n:inst.length, every, keysD, n1, n2, start, end:last, months:monthsBetween(start, last), p};
}
const everyName = e => ({1:'ежемесячно', 2:'раз в 2 месяца', 3:'раз в квартал', 6:'раз в полгода', 12:'раз в год'})[e] || 'раз в ' + e + ' мес.';
const instText = s => {if (!s.n) return ''; if (s.n1 && s.n2) {const a = s.inst[0].a, b = s.inst[s.inst.length - 1].a; if (Math.abs(a - b) > 1) return s.n1 + ' × ' + money(a) + ' + ' + s.n2 + ' × ' + money(b)} return s.n + ' × ' + money(s.perInst)};
function planSummary(s){
  if (!s.inst.length) return 'Полная оплата: ' + money(s.total);
  return 'Первый взнос ' + money(s.downTotal) + ' (' + Math.round(s.downTotal / s.total * 100) + '%' + (s.downN > 1 ? ', ' + s.downN + ' частями помесячно' : '') + '), затем ' + s.inst.length + ' ' + plural(s.inst.length, 'платёж', 'платежа', 'платежей') + ' ' + everyName(s.every) + '';
}
/* buyer's extra costs: computed from the unit price; title deed 4% for a foreign buyer's first property, 5.5% for a second (Land Registry rate until 05.01.2027); lawyer from £2 000 */
const EXO = () => ({first:OFFER && OFFER.tfirst !== false, lawyer:OFFER && OFFER.lawyer != null && OFFER.lawyer !== '' ? num(OFFER.lawyer) : 2000});
function extrasFor(pid, price, tid, opt){
  const o = opt || EXO();
  return D.extras.filter(e => (!e.only || e.only.includes(pid)) && (!e.types || !tid || e.types.includes(tid))).map(e => {
    const pct = e.id === 'title' && !o.first ? e.pct2 : e.pct, gbp = e.id === 'lawyer' ? o.lawyer : e.gbp;
    return {...e, pct, gbp, amt:pct ? Math.round(price * pct / 100) : gbp || 0};
  });
}
const extrasTotal = ex => ex.reduce((a, e) => a + e.amt, 0);
function extrasHtml(price, pid, tid, opts){
  const ex = extrasFor(pid, price, tid), tot = extrasTotal(ex), o = EXO();
  return `<section class="exbox${opts && opts.compact ? ' compact' : ''}"><div class="ex-h"><div><span class="eyebrow dk">Расходы покупателя сверх цены</span><h3>≈ ${money(tot)}</h3><small>${price ? 'Это ' + (tot / price * 100).toFixed(1).replace('.', ',') + '% от цены ' + money(price) : ''}</small></div>
    <div class="ex-o"><div class="seg sm" data-ex="first"><button aria-pressed="${o.first}" data-v="1">Первая недвижимость в ТРСК · 4%</button><button aria-pressed="${!o.first}" data-v="0">Не первая · 5,5%</button></div>
    <label class="fl sm"><span>Юрист, £</span><input type="number" min="0" step="100" data-ex="lawyer" value="${o.lawyer}"></label></div></div>
  <div class="ex-rows">${ex.map(e => `<div class="ex-r"><div><b>${esc(e.n)}</b><small>${esc(e.when)}</small></div><em>${e.pct ? PC(e.pct) : 'от ' + money(2000)}</em><strong>${money(e.amt)}</strong></div>`).join('')}</div>
  <div class="ex-t"><span>Цена + расходы</span><b>${money(price + tot)}</b></div>
  <p class="muted">Ориентировочный расчёт от цены по договору. Титул: ставка Тапу для иностранного покупателя 4% за первую недвижимость и 5,5% за вторую (сниженная ставка до 05.01.2027). Платится при переоформлении, по ставке на эту дату.</p></section>`;
}

/* ---------- auth & storage ---------- */
let ME = store.get('yl-me', null);
let OFFERS = [];
const blankOffer = () => ({id:uid('KP'), title:'', items:[], brand:'oz', lang:I18.lang, show:{project:true, real:true, plans:true, extras:true, schedule:true}, note:'', status:'draft', created:today(), updated:today()});
let OFFER = null;
const okey = () => 'yl-offers-' + (ME ? ME.phone : '');
function loadMine(){OFFERS = store.get(okey(), []); OFFER = store.get('yl-draft-' + (ME ? ME.phone : ''), null) || blankOffer()}
const saveDraft = () => {if (ME) store.set('yl-draft-' + ME.phone, OFFER)};
const saveOffers = () => store.set(okey(), OFFERS);
const normPhone = s => String(s || '').replace(/[^\d+]/g, '').replace(/^00/, '+');
async function sha(s){
  try {const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('bv:' + s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')}
  catch (e) {let h = 0; for (const c of 'bv:' + s) h = (h * 31 + c.charCodeAt(0)) | 0; return 'x' + h}
}
const API_ERR = {
  net:'Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.', server:'Сервер временно недоступен. Попробуйте через минуту.',
  exists:'Этот номер уже зарегистрирован. Нажмите «Войти» и введите пароль.', not_found:'Агент с таким номером не найден. Проверьте номер или зарегистрируйтесь.',
  password:'Неверный пароль. Если забыли его, напишите администратору — он сбросит пароль.', blocked:'Доступ к порталу приостановлен. Свяжитесь с администратором.',
  phone:'Укажите телефон полностью, с кодом страны.', fields:'Заполните имя и агентство.', auth:'Сессия устарела. Войдите ещё раз.'
};
async function api(action, body = {}, tries = 2){
  if (!D.api) return null;
  for (let t = 0; t < tries; t++) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 25000);
    try {
      const r = await fetch(D.api, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify({action, ...body}), signal:ctl.signal, redirect:'follow'});
      clearTimeout(timer);
      const j = await r.json(); if (j && j.error === 'server' && t < tries - 1) {await new Promise(r => setTimeout(r, 1200)); continue} return j;
    } catch (e) {clearTimeout(timer); if (t < tries - 1) {await new Promise(r => setTimeout(r, 1200)); continue} return {ok:false, error:'net'}}
  }
}
const phoneKey = p => {let d = String(p || '').replace(/\D/g, ''); if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1); return d};
const errText = r => API_ERR[r && r.error] || API_ERR.server;
function mergeOffers(phone, list){if (!Array.isArray(list)) return; const k = 'yl-offers-' + phone, loc = store.get(k, []), ids = new Set(loc.map(o => o.id)); store.set(k, [...loc, ...list.filter(o => o && !ids.has(o.id))])}
async function register(f){
  const phone = '+' + phoneKey(f.phone), hash = await sha(phoneKey(f.phone) + ':' + f.pass);
  const prof = {fn:f.fn.trim(), ln:(f.ln || '').trim(), agency:f.agency.trim(), city:(f.city || '').trim(), email:(f.email || '').trim(), phone, created:today()};
  if (D.api) {
    const r = await api('register', {agent:prof, hash});
    if (!r || !r.ok) return errText(r);
    ME = {...prof, ...r.agent, phone}; store.set('yl-me', ME); if (r.units) applyStatus(r.units, r.prices); return '';
  }
  const users = store.get('yl-users', {});
  if (users[phone]) return API_ERR.exists;
  users[phone] = {hash, prof}; store.set('yl-users', users);
  ME = prof; store.set('yl-me', ME); return '';
}
async function login(phoneIn, pass){
  const phone = '+' + phoneKey(phoneIn), hash = await sha(phoneKey(phoneIn) + ':' + pass);
  if (D.api) {
    const r = await api('login', {phone, hash});
    if (!r || !r.ok) return errText(r);
    ME = {...r.agent, phone}; store.set('yl-me', ME); mergeOffers(phone, r.offers); if (r.units) applyStatus(r.units, r.prices);
    return '';
  }
  const u = store.get('yl-users', {})[phone];
  if (!u) return API_ERR.not_found;
  if (u.hash !== hash) return 'Неверный пароль.';
  ME = u.prof; store.set('yl-me', ME); return '';
}
/* unit statuses set by the admin override the price list */
let STATUS = store.get('yl-status', {});
let PRICES = store.get('yl-prices', {});
function applyPrices(map){
  if (!map || typeof map !== 'object') return false; let ch = false; PRICES = map; store.set('yl-prices', map);
  UNITS.forEach(u => {const v = num(map[u.key]) || u.pr0 || 0; if (u.price !== v) {u.price = v; ch = true}});
  D.projects.forEach(p => p.units.forEach(u => {u.price = num(map[p.id + ':' + u.id]) || u.pr0 || 0}));
  return ch;
}
function applyStatus(map, prices){
  if (prices) applyPrices(prices);
  if (!map || typeof map !== 'object') return false; let ch = false;
  STATUS = map; store.set('yl-status', map);
  UNITS.forEach(u => {const st = map[u.key] || u.st0; if (u.st !== st) {u.st = st; ch = true}});
  D.projects.forEach(p => p.units.forEach(u => {const st = map[p.id + ':' + u.id] || u.st0; if (st) u.st = st}));
  return ch;
}
async function syncServer(){
  if (!D.api) return;
  if (ME && ME.token) {
    const r = await api('me', {phone:ME.phone, token:ME.token}, 1);
    if (r && r.ok) {ME = {...ME, ...r.agent, logo:r.agent.logo || ME.logo}; store.set('yl-me', ME); mergeOffers(ME.phone, r.offers); OFFERS = store.get(okey(), []); applyStatus(r.units, r.prices); rerender()}
    else if (r && (r.error === 'auth' || r.error === 'blocked')) {const adm = route().v === 'admin'; if (!adm) toast(errText(r), 5000); logout(adm)}
  } else {
    const r = await api('status', {}, 1); if (r && r.ok) {const a = applyPrices(r.prices || {}), b = applyStatus(r.units); if (a || b) rerender()}
  }
}
function rerender(){if (route().v === 'admin') return; const y = scrollY; render(); scrollTo(0, y)}
function logout(stay){ME = null; store.del('yl-me'); if (!stay) location.hash = '#/'; render()}
function saveProfile(p){
  ME = {...ME, ...p}; store.set('yl-me', ME);
  const users = store.get('yl-users', {}); if (users[ME.phone]) {users[ME.phone].prof = ME; store.set('yl-users', users)}
  api('profile', {agent:ME, phone:ME.phone, token:ME.token});
}

/* ---------- offer ---------- */
const inOffer = key => OFFER.items.some(i => i.key === key);
function addToOffer(key, plan){
  if (inOffer(key)) return;
  const u = UK[key]; if (!u) return;
  OFFER.items.push({key, price:u.price || 0, plan:plan ? {...plan} : planFor(u)}); OFFER.updated = today(); saveDraft(); navBadge();
  toast('Добавлено в КП: ' + uname(u));
}
function removeFromOffer(key){OFFER.items = OFFER.items.filter(i => i.key !== key); saveDraft(); navBadge()}
const offerTotal = o => (o.items || []).reduce((s, i) => s + schedule(i.price, i.plan).total, 0);
const offerName = o => o.title || (o.items || []).map(i => UK[i.key] ? uname(UK[i.key]) : '').filter(Boolean).join(', ') || 'Без названия';
function storeOffer(status){
  if (!OFFER.items.length) {toast('Добавьте в КП хотя бы один юнит'); return false}
  OFFER.updated = today(); if (status) OFFER.status = status;
  const i = OFFERS.findIndex(o => o.id === OFFER.id); const copy = JSON.parse(JSON.stringify(OFFER));
  if (i >= 0) OFFERS[i] = copy; else OFFERS.unshift(copy);
  saveOffers(); saveDraft();
  api('saveOffer', {agentId:ME && ME.id, phone:ME && ME.phone, token:ME && ME.token, offer:copy, summary:{name:offerName(copy), total:offerTotal(copy), units:copy.items.map(x => x.key).join(', ')}}).then(r => {if (r && (r.error === 'auth' || r.error === 'blocked')) {toast(errText(r), 5000); logout()}});
  return true;
}

/* ---------- render: landing ---------- */
const brandHtml = light => '<a class="brand' + (light ? ' light' : '') + '" href="#/"><img src="img/' + (light ? 'logo-yl-w' : 'logo-yl') + '.png" alt="YeniLand"><span data-notr>' + esc(I18.tr('Портал агента')).replace(' ', ' <br>') + '</span></a>';
function landing(){
  const p = PJ.yl, all = UNITS.filter(u => u.st === 'a'), mp = minPrice(all);
  const nT = id => all.filter(u => u.t === id).length;
  return `<div class="pub">
  <header class="nav" id="nav"><div class="wrap">${brandHtml(false)}
    <nav class="links"><a href="#plan">Генплан</a><a href="#villas">Юниты</a><a href="#gallery">Галерея</a><a href="#how">Как это работает</a><a href="#contacts">Контакты</a></nav>
    <div class="nav-r">${langSel()}${ME ? `<a class="btn sm gold" href="#/units">Мой кабинет</a>` : `<button class="btn sm line" data-act="login">Войти</button><button class="btn sm gold" data-act="reg">Регистрация</button>`}</div>
  </div></header>
  <section class="hero2">
    <div class="h2-t"><div class="eyebrow dk" data-notr>ESENTEPE · GIRNE · NORTHERN CYPRUS</div>
      <h1>42 резиденции <i>у самого моря</i></h1>
      <p>Портал для агентов YeniLand: свободные юниты на генплане, цены из прайса, планировки, ход стройки и коммерческое предложение для клиента в PDF и WhatsApp за минуту — с логотипом YeniLand или под брендом вашего агентства.</p>
      <div class="cta">${ME ? `<a class="btn gold" href="#/units">Открыть юниты ${ic('arrow')}</a>` : `<button class="btn gold" data-act="reg">Стать агентом ${ic('arrow')}</button><button class="btn line" data-act="login">У меня есть аккаунт</button>`}</div>
    </div>
    <div class="h2-ph" style="background-image:url(${img(p.hero)})"><span class="h2-loc"><b>3 минуты</b>до пляжа и гольф-поля</span></div>
  </section>
  <div class="band"><div class="wrap">
    <div><b>${UNITS.length}</b><span>юнита в комплексе</span></div>
    <div><b>${all.length}</b><span>${plural(all.length, 'свободен', 'свободны', 'свободны')} сейчас</span></div>
    <div><b>${mp ? 'от ' + money(mp) : '1+0 — 3+1'}</b><span>студия-пентхаус 1+0</span></div>
    <div><b>35% + 24</b><span>первый взнос и месяцев рассрочки</span></div>
  </div></div>
  <section id="plan" class="sec spl-sec"><div class="wrap">
    <div class="sh"><div><div class="eyebrow dk">Генплан онлайн</div><h2>Наличие <i>по юнитам</i></h2></div><p>Цвет метки — статус: зелёный — свободен, жёлтый — резерв, красный — продан. Статусы обновляет менеджер YeniLand, агенты видят их сразу.</p></div>
    ${splanHtml(p, !ME)}
  </div></section>
  <section id="villas" class="sec"><div class="wrap">
    <div class="sh"><div><div class="eyebrow dk">Четыре типа</div><h2>Студии, квартиры <i>и дуплекс-виллы</i></h2></div><p>${esc(p.about[1])}</p></div>
    <div class="vtypes four">${p.types.map(t => {const us = UNITS.filter(u => u.t === t.id); return `<article class="vt"><div class="vt-ph" style="background-image:url(${img(t.int[0], 1)})"><span class="tag">${esc(t.blocks)}</span></div><div class="vt-b"><div class="eyebrow dk">${esc(t.cat)}</div><h3>${esc(t.name)}</h3><ul>${t.feat.slice(0, 5).map(f => `<li>${ic('check')}${esc(f)}</li>`).join('')}</ul><div class="vt-f"><b>${nT(t.id)} ${plural(nT(t.id), 'свободен', 'свободны', 'свободно')}</b><span>из ${us.length}</span></div></div></article>`}).join('')}</div>
  </div></section>
  <section id="gallery" class="sec gal-sec"><div class="wrap">
    <div class="sh"><div><div class="eyebrow dk">Рендеры и стройка</div><h2>Галерея</h2></div><p>${esc(p.about[2])}</p></div>
    ${gallery(p.gallery.slice(0, 7), 'g7')}
  </div></section>
  <section id="how" class="sec how"><div class="wrap">
    <div class="sh"><div><div class="eyebrow dk">Как это работает</div><h2>КП в два клика</h2></div></div>
    <ol class="steps">
      <li><b>Регистрация</b><span>Имя, агентство, WhatsApp и email. Вход по номеру и паролю с любого устройства.</span></li>
      <li><b>Выбор юнита</b><span>Генплан со статусами, площади, сад на крыше, парковка, рендеры, интерьеры и планировки каждого типа.</span></li>
      <li><b>Рассрочка</b><span>План застройщика 35% + 24 месяца или свой: первый взнос, число платежей, скидка и расходы покупателя.</span></li>
      <li><b>КП в PDF и WhatsApp</b><span>С логотипом YeniLand или под брендом вашего агентства. Без персональных данных клиента.</span></li>
    </ol>
  </div></section>
  <footer class="foot" id="contacts"><div class="wrap">
    ${brandHtml(true)}
    <div class="fc"><b>${esc(D.company.name)}</b>${contactLinks()}<span>${esc(D.company.address)}</span></div>
    <div class="fc"><b>Рядом</b>${p.near.slice(0, 4).map(([a, b]) => `<span>${esc(a)} · ${esc(b)}</span>`).join('')}</div>
    <div class="fc"><b>Данные</b><a href="#/admin">Вход для менеджера</a><span>Площади, цены, статусы и материалы — с Google Drive застройщика, обновлено ${fdate(D.updated)}.</span></div>
  </div></footer></div>`;
}
const contactLinks = () => D.company.phones.map(([p, l]) => `<a href="https://wa.me/${p.replace(/\D/g, '')}" target="_blank" rel="noopener">${p} <small>${esc(l)}</small></a>`).join('') + D.company.emails.map(e => `<a href="mailto:${e}">${e}</a>`).join('') + `<a href="${D.company.site}" target="_blank" rel="noopener" data-notr>${esc(D.company.siteName || D.company.site)}</a>` + (D.company.insta ? `<a href="${D.company.insta}" target="_blank" rel="noopener" data-notr>Instagram @YeniLand_Cyprus</a>` : '');

/* ---------- auth modal ---------- */
function authHtml(mode){
  const reg = mode === 'reg';
  return `<div class="auth"><div class="auth-ph" style="background-image:url(${img(reg ? 'pool-night' : 'aerial', 1)})"><div><img src="img/logo-yl-w.png" alt=""><ul><li>Свободные юниты на генплане</li><li>Калькулятор рассрочки</li><li>КП с логотипом и без</li></ul></div></div>
  <form class="auth-f" id="authf" novalidate data-mode="${mode}">
    <div class="eyebrow dk">${reg ? 'Регистрация агента' : 'Вход для агентов'}</div>
    <h3>${reg ? 'Создайте кабинет' : 'С возвращением'}</h3>
    ${reg ? `<div class="two"><label class="fl"><span>Имя</span><input name="fn" autocomplete="given-name" required></label><label class="fl"><span>Фамилия</span><input name="ln" autocomplete="family-name" required></label></div>
    <label class="fl"><span>Агентство</span><input name="agency" autocomplete="organization" placeholder="Если работаете самостоятельно — «частный агент»" required></label>
    <div class="two"><label class="fl"><span>Город / страна</span><input name="city"></label><label class="fl"><span>Email</span><input name="email" type="email" autocomplete="email" required></label></div>` : ''}
    <label class="fl"><span>Телефон / WhatsApp</span><input name="phone" type="tel" autocomplete="tel" placeholder="+7 900 000 00 00" required></label>
    <label class="fl"><span>Пароль${reg ? ' (минимум 6 символов)' : ''}</span><span class="pw"><input name="pass" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}" minlength="6" required><button type="button" class="eyeb" data-act="eyepass" aria-label="Показать пароль">${ic('eye')}</button></span></label>
    ${reg ? '<label class="cons"><input type="checkbox" name="ok" checked> Согласен на передачу моих контактов застройщику YeniLand</label>' : ''}
    <div class="err" id="autherr"></div>
    <button class="btn gold wide">${reg ? 'Создать кабинет' : 'Войти'}</button>
    ${reg ? '' : '<p class="forgot">Забыли пароль? Напишите менеджеру YeniLand — он сбросит пароль, и вы войдёте с новым.</p>'}
    <p class="switch">${reg ? 'Уже есть аккаунт? <a href="#/login">Войти</a>' : 'Нет аккаунта? <a href="#/register">Зарегистрироваться</a>'}</p>
  </form></div>`;
}
async function submitAuth(f){
  const fd = Object.fromEntries(new FormData(f)); const err = $('#autherr'); err.textContent = '';
  const reg = f.dataset.mode === 'reg';
  if (phoneKey(fd.phone).length < 9) return err.textContent = 'Укажите телефон полностью, с кодом страны, например +90 533 123 45 67.';
  if ((fd.pass || '').length < 6) return err.textContent = 'Пароль — минимум 6 символов.';
  if (reg && fd.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(fd.email.trim())) return err.textContent = 'Проверьте email.';
  if (reg && (!fd.fn.trim() || !fd.agency.trim())) return err.textContent = 'Заполните имя и агентство.';
  if (reg && !(fd.email || '').trim()) return err.textContent = 'Укажите email — по нему менеджер сможет связаться с вами.';
  if (reg && !fd.ok) return err.textContent = 'Нужно согласие на передачу контактов.';
  const b = $('button', f); b.disabled = true; b.textContent = 'Подождите…';
  const e = reg ? await register(fd) : await login(fd.phone, fd.pass);
  b.disabled = false; b.textContent = reg ? 'Создать кабинет' : 'Войти';
  if (e) return err.textContent = e;
  dlgClose(); loadMine(); location.hash = PENDING || '#/units'; PENDING = null; render();
  toast(reg ? 'Кабинет создан. Добро пожаловать!' : 'Здравствуйте, ' + ME.fn + '!');
}

/* ---------- shell ---------- */
const VIEWS = [['units', 'Юниты', 'grid'], ['projects', 'О проекте', 'home'], ['offer', 'Конструктор КП', 'calc'], ['offers', 'Мои КП', 'doc'], ['docs', 'Материалы', 'folder'], ['me', 'Профиль', 'user']];
function shell(view, body){
  return `<div class="app">
  <aside class="side" id="side">${brandHtml(false)}
    <nav>${VIEWS.map(([v, n, i]) => `<a href="#/${v}" class="${view === v ? 'on' : ''}">${ic(i)}<span>${n}</span>${v === 'offer' ? `<em id="kpn"${OFFER.items.length ? '' : ' hidden'}>${OFFER.items.length}</em>` : ''}</a>`).join('')}
    <div class="side-sec">Юниты YeniLand</div><div class="side-v">${UNITS.map(u => `<a class="sv st-${u.st}" href="#/u/${u.pid}/${u.id}" title="${esc(VN(u) + ' · ' + typeOf(u).name + ' · ' + ST[u.st])}"><b data-notr>${esc(u.id)}</b></a>`).join('')}</div></nav>
    ${langHtml('side-l')}
    <div class="side-me"><div class="av">${esc(((ME.fn || '')[0] || '') + ((ME.ln || '')[0] || ''))}</div><div><b>${esc(ME.fn + ' ' + (ME.ln || ''))}</b><span>${esc(ME.agency || '')}</span></div><button data-act="logout" title="Выйти" aria-label="Выйти">${ic('out')}</button></div>
  </aside>
  <div class="main"><div class="topm"><button class="burger" data-act="menu" aria-label="Меню">${ic('menu')}</button>${brandHtml(false)}${langSel('top-l')}<a href="#/offer" class="kpbtn">${ic('calc')}<em>${OFFER.items.length}</em></a></div>${body}</div></div>`;
}
function navBadge(){const e = $('#kpn'); if (e) {e.textContent = OFFER.items.length; e.hidden = !OFFER.items.length} const m = $('.kpbtn em'); if (m) m.textContent = OFFER.items.length}
const head = (title, sub, right = '') => `<header class="vh"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${right}</header>`;

/* ---------- units view ---------- */
let F = {p:'all', ph:'all', r:'all', t:'all', st:'a', max:0, q:'', sort:'no', view:'cards', ...store.get('yl-filter', {})};
let SHOWN = 48;
function unitCard(u){
  const t = typeOf(u), p = PJ[u.pid], on = inOffer(u.key);
  return `<article class="uc st-${u.st}">
    <a class="uc-ph" href="#/u/${u.pid}/${encodeURIComponent(u.id)}" style="background-image:url(${img(cover(u), 1)})"><span class="tag st-${u.st}">${ST[u.st]}</span></a>
    <div class="uc-b">
      <div class="uc-t"><a href="#/u/${u.pid}/${encodeURIComponent(u.id)}"><b>${esc(VN(u))}</b> <span>${esc(t.name)}</span></a><em>${esc(u.rooms)}</em></div>
      <div class="uc-k">${esc(m2(area(u)) + ' жилая · всего ' + m2(u.total))}</div>
      <div class="uc-s">${esc(uparts(u).slice(0, 3).join(' · '))}</div>
      <div class="uc-f"><div class="pr">${u.price ? money(u.price) : 'Цена по запросу'}${u.unf ? `<small>без мебели ${money(u.unf)}</small>` : ''}</div>
      ${u.st === 'a' && u.price ? `<button class="btn sm ${on ? 'on' : 'line'}" data-act="add" data-key="${u.key}">${on ? ic('check') + 'В КП' : ic('plus') + 'КП'}</button>` : u.st === 'a' ? `<a class="btn sm line" href="#/u/${u.pid}/${encodeURIComponent(u.id)}">${ic('calc')} Расчёт</a>` : ''}</div>
    </div></article>`;
}
function filtered(){
  const q = (F.q || '').toLowerCase().trim();
  let us = UNITS.filter(u => (F.p === 'all' || u.pid === F.p) && (F.ph === 'all' || F.p === 'all' || String(u.ph) === F.ph) && (F.t === 'all' || F.p === 'all' || u.t === F.t) && catOk(u, F.r) && (F.st === 'all' || u.st === F.st) && (!F.max || (u.price && u.price <= F.max)));
  if (q) us = us.filter(u => (uname(u) + ' ' + u.id + ' ' + PJ[u.pid].name + ' ' + kindOf(u) + ' ' + (u.floor || '') + ' ' + (u.note || '') + ' ' + (u.blk || '') + ' ' + (u.roof ? 'крыша' : '') + ' ' + (u.gar ? 'сад' : '')).toLowerCase().includes(q));
  const k = F.sort; us.sort((a, b) => k === 'no' ? ncmp(a.id, b.id) : k === 'total' ? (b.total || 0) - (a.total || 0) : k === 'price' ? (a.price || 9e9) - (b.price || 9e9) : k === 'pricedesc' ? (b.price || 0) - (a.price || 0) : k === 'area' ? (area(b) || 0) - (area(a) || 0) : k === 'm2' ? (a.price && area(a) ? a.price / area(a) : 9e9) - (b.price && area(b) ? b.price / area(b) : 9e9) : 0);
  return us;
}
function unitsView(){
  const us = filtered(), p = PJ.yl;
  const free = UNITS.filter(u => u.st === 'a'), minP = minPrice(free);
  const maxes = [0, 250000, 350000, 450000, 650000];
  const kpi = `<div class="kpis"><div class="k"><span>Свободно сейчас</span><b>${free.length}</b><em>из ${UNITS.length} юнитов</em></div><div class="k"><span>В резерве</span><b>${UNITS.filter(u => u.st === 'r').length}</b><em>продано ${UNITS.filter(u => u.st === 's').length}</em></div><div class="k"><span>Цена</span><b>${minP ? 'от ' + money(minP) : 'по запросу'}</b><em>${minP ? '35% + 24 месяца' : 'уточните у YeniLand'}</em></div><a class="k" href="#/offers"><span>Мои КП</span><b>${OFFERS.length}</b><em>${OFFER.items.length ? 'в конструкторе: ' + OFFER.items.length : 'соберите первое КП'}</em></a></div>`;
  return head('Юниты YeniLand', `Генплан, статусы и параметры каждого юнита · обновлено ${esc(dmy(new Date(D.updated)))}`, `<div class="seg vtog" data-f="view"><button aria-pressed="${F.view !== 'table'}" data-v="cards">Карточки</button><button aria-pressed="${F.view === 'table'}" data-v="table">Таблица</button></div>`) + kpi + `
  <section class="card spcard">${splanHtml(p)}</section>
  <div class="flt" id="flt">
    <div class="seg" data-f="r">${CAT.map(([v, n]) => `<button aria-pressed="${F.r === v}" data-v="${v}">${n}</button>`).join('')}</div>
    <div class="flt-r">
      ${minP ? `<label class="sel"><span>Бюджет до</span><select data-f="max">${maxes.map(m => `<option value="${m}"${F.max == m ? ' selected' : ''}>${m ? money(m) : 'любой'}</option>`).join('')}</select></label>` : ''}
      <label class="sel"><span>Статус</span><select data-f="st">${[['a', 'Свободные'], ['all', 'Все'], ['r', 'Резерв'], ['s', 'Проданные']].map(([v, n]) => `<option value="${v}"${F.st === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="sel"><span>Сортировка</span><select data-f="sort">${[['no', 'По номеру'], ['price', 'Сначала дешевле'], ['pricedesc', 'Сначала дороже'], ['total', 'По общей площади'], ['area', 'По жилой площади']].map(([v, n]) => `<option value="${v}"${F.sort === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
    </div>
  </div>
  <div class="cnt">${us.length} ${plural(us.length, 'юнит', 'юнита', 'юнитов')}${F.r !== 'all' || F.max || F.q || F.st !== 'a' ? ' · <button class="lnk" data-act="freset">Сбросить фильтры</button>' : ''}</div>
  <div class="${F.view === 'table' ? 'utab' : 'ugrid'}" id="ugrid">${gridHtml(us)}</div>`;
}
function unitRow(u){
  const t = typeOf(u), p = PJ[u.pid], on = inOffer(u.key), h = '#/u/' + u.pid + '/' + encodeURIComponent(u.id);
  return `<tr class="st-${u.st}"><td><a href="${h}"><b>${esc(VN(u))}</b></a><small>${esc(t.name)}</small></td><td>${esc(u.rooms)}</td><td class="nw">${esc(m2(area(u)))}</td><td class="nw">${esc(m2(u.ter))}</td><td class="nw">${esc(m2(u.roof || u.gar))}<small>${u.roof ? 'на крыше' : u.gar ? 'сад' : ''}</small></td><td class="nw">${esc(m2(u.total))}</td><td class="r nw">${u.price ? money(u.price) : 'Цена по запросу'}</td><td class="nw">${u.st === 'a' && u.price ? `<button class="addb ${on ? 'on' : ''}" data-act="add" data-key="${u.key}">${on ? '✓ В КП' : '+ КП'}</button>` : u.st === 'a' ? `<a class="addb" href="${h}">Расчёт</a>` : `<span class="stb st-${u.st}">${ST[u.st]}</span>`}</td></tr>`;
}
function gridHtml(us){
  if (F.view === 'table') return (us.length ? `<div class="scroll"><table class="ulist"><thead><tr><th>Юнит</th><th>Комнаты</th><th>Жилая</th><th>Терраса</th><th>Сад</th><th>Всего</th><th class="r">Цена</th><th></th></tr></thead><tbody>${us.slice(0, SHOWN).map(unitRow).join('')}</tbody></table></div>` : '<div class="empty">Нет юнитов по этим фильтрам. Измените фильтры.</div>') + (us.length > SHOWN ? `<div class="more"><button class="btn line" data-act="more">Показать ещё ${Math.min(48, us.length - SHOWN)} из ${us.length - SHOWN}</button></div>` : '');
  return (us.slice(0, SHOWN).map(unitCard).join('') || '<div class="empty">Нет юнитов по этим фильтрам. Измените фильтры.</div>') + (us.length > SHOWN ? `<div class="more"><button class="btn line" data-act="more">Показать ещё ${Math.min(48, us.length - SHOWN)} из ${us.length - SHOWN}</button></div>` : '');
}

/* ---------- unit page ---------- */
function specRows(u){
  const t = typeOf(u), p = PJ[u.pid];
  return [
    ['Проект', p.name + ' · ' + p.place], ['Юнит', u.id + ' · ' + t.blocks], ['Тип', t.name + ' — ' + t.cat], ['Комнат', u.rooms], ['Расположение', u.floor],
    ['Жилая площадь', m2(area(u))], ['Терраса', m2(u.ter)], ['Сад на крыше', m2(u.roof)], ['Сад', m2(u.gar)], ['Крытая парковка', m2(u.park)], ['Кладовая', m2(u.dep)], ['Общая площадь', m2(u.total)],
    ['Статус', ST[u.st]], ['Стадия', p.status]
  ].filter(r => r[1]);
}
function gallery(list, cls = ''){
  return `<div class="gal ${cls}">${list.map((g, i) => `<button class="g${i === 0 ? ' big' : ''}" data-act="lb" data-list="${esc(list.join(','))}" data-i="${i}" style="background-image:url(${img(g, i ? 1 : 0)})" aria-label="Фото ${i + 1}"></button>`).join('')}</div>`;
}
let CALC = null;
function unitView(pid, id){
  const u = UK[pid + ':' + id]; if (!u) return head('Юнит не найден', '<a href="#/units">Вернуться к списку юнитов</a>');
  const t = typeOf(u), p = PJ[u.pid];
  const ext = [...t.ext, ...p.gallery.filter(g => !t.ext.includes(g))].slice(0, 5);
  if (!CALC || CALC.key !== u.key) {const it = OFFER.items.find(i => i.key === u.key); CALC = {key:u.key, price:it ? it.price : u.price, unf:it ? !!it.unf : false, plan:it ? {...it.plan} : planFor(u)}}
  return `<div class="crumbs"><a href="#/units">${ic('back')} Юниты</a> / <a href="#/p/${p.id}">${esc(p.name)}</a> / ${esc(VN(u))}</div>
  <div class="uhead"><div><div class="eyebrow dk">${esc(p.name)} · ${esc(t.name)}</div><h1>${esc(VN(u))} <span>${esc(u.rooms)}</span></h1><p>${esc([m2(area(u)) + ' жилая', ...uparts(u), 'всего ' + m2(u.total)].join(' · '))}</p></div>
  <div class="uh-r"><div class="pr">${u.price ? money(u.price) : 'Цена по запросу'}</div>${u.unf ? `<small class="unf">без мебели ${money(u.unf)}</small>` : ''}<span class="stb st-${u.st}">${ST[u.st]}</span></div></div>
  ${gallery(ext, 'g5')}
  <div class="ucols">
    <div class="ucol-l">
      <section class="card"><h3>Характеристики</h3><dl class="spec">${specRows(u).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      </section>
      <section class="card"><h3>Об этом типе</h3><p>${esc(t.desc)}</p>${t.feat.length ? `<ul class="feat">${t.feat.map(f => `<li>${ic('check')}${esc(f)}</li>`).join('')}</ul>` : ''}</section>
      ${t.plans.length ? `<section class="card"><h3>Планировки</h3><div class="plans">${t.plans.map(([s, c], i) => `<figure><button data-act="lb" data-list="${esc(t.plans.map(x => x[0]).join(','))}" data-i="${i}" style="background-image:url(${img(s, 1)})" aria-label="${esc(c)}"></button><figcaption>${esc(c)}</figcaption></figure>`).join('')}</div></section>` : ''}
      ${t.real && t.real.length ? `<section class="card"><h3>Реальные фото</h3>${gallery(t.real, 'g3')}<p class="muted">${esc(t.realNote || 'Готовый дом сегодня')}.</p></section>` : ''}
      ${t.int.length ? `<section class="card"><h3>Интерьеры</h3>${gallery(t.int, 'g3')}<p class="muted">3D-визуализация застройщика: пример отделки и меблировки, итоговый вид может отличаться.</p></section>` : ''}
      ${PJ[u.pid].opts && PJ[u.pid].opts.length ? `<section class="card"><h3>Опции за доплату</h3><ul class="amen">${PJ[u.pid].opts.map(x => `<li>${ic('plus')}${esc(x)}</li>`).join('')}</ul></section>` : ''}
      ${PJ[u.pid].amen && PJ[u.pid].amen.length ? `<section class="card"><h3>Инфраструктура комплекса</h3><ul class="amen">${PJ[u.pid].amen.slice(0, 10).map(x => `<li>${ic('check')}${esc(x)}</li>`).join('')}</ul></section>` : ''}
    </div>
    <div class="ucol-r"><section class="card calc" id="calc">${calcHtml(u)}</section><section class="card"><h3>Юнит на генплане</h3>${miniPlan(u)}</section></div>
  </div>`;
}
function calcHtml(u){
  const c = CALC, p = c.plan, s = schedule(c.price, p), on = inOffer(u.key);
  const fld = (k, l, v, o = {}) => `<label class="fl sm"><span>${l}</span><input data-c="${k}" type="${o.type || 'number'}" value="${esc(v)}"${o.step ? ' step="' + o.step + '"' : ''}${o.min != null ? ' min="' + o.min + '"' : ''}${o.max != null ? ' max="' + o.max + '"' : ''}></label>`;
  return `<div class="calc-h"><h3>Калькулятор рассрочки</h3><span>${esc(PLANS[p.id] ? PLANS[p.id].t : '')}</span></div>
  ${!u.price && u.st === 'a' ? `<p class="hint">${c.price ? 'Цена введена вами — проверьте её у YeniLand перед отправкой клиенту.' : 'Застройщик пока не опубликовал цену. Узнайте её у YeniLand и впишите в поле «Цена» — расчёт и КП появятся сразу.'}</p>` : ''}
  <div class="presets">${plansOf(u.pid).map(P => `<button aria-pressed="${p.id === P.id}" data-act="preset" data-id="${P.id}">${esc(P.n)}</button>`).join('')}</div>
  <div class="cgrid">
    ${u.unf ? `<label class="fl sm"><span>Комплектация</span><select data-c="unf"><option value="0"${c.unf ? '' : ' selected'}>С мебелью — ${money(u.price)}</option><option value="1"${c.unf ? ' selected' : ''}>Без мебели — ${money(u.unf)}</option></select></label>` : ''}
    ${fld('price', u.price ? 'Цена, £' : 'Цена от застройщика, £', c.price || '', {step:1000, min:0})}
    ${fld('disc', 'Скидка, £', p.disc || 0, {step:1000, min:0})}
    ${fld('dep', 'Депозит, £', p.dep, {step:500, min:0})}
    <label class="fl sm"><span>Первый взнос: <b id="downv">${p.down}%</b></span><input data-c="down" type="range" min="10" max="100" step="5" value="${p.down}"></label>
    ${p.down < 100 ? fld('downN', 'Первый взнос частями, мес.', p.downN || 1, {min:1, max:12}) : ''}
    ${p.down < 100 ? (p.keys ? `${fld('keysDate', 'Дата ключей', p.keysDate || '', {type:'month'})}${fld('keysShare', 'До ключей, % цены', p.keysShare, {min:0, max:90})}${fld('after', 'Платежей после ключей', p.after, {min:0, max:60})}` : fld('n', 'Количество платежей', p.n, {min:1, max:120})) : ''}
    ${p.down < 100 ? `<label class="fl sm"><span>Периодичность</span><select data-c="every">${[1, 2, 3, 6].map(e => `<option value="${e}"${p.every == e ? ' selected' : ''}>${everyName(e)}</option>`).join('')}</select></label>${fld('mk', 'Наценка за рассрочку, %', p.mk || 0, {min:0, max:50, step:0.5})}` : ''}
    ${fld('start', 'Дата бронирования', p.start || today(), {type:'date'})}
  </div>
  <div class="sumbox">
    <div class="big"><span>Итого к оплате</span><b>${money(s.total)}</b>${s.disc ? `<small>скидка ${money(s.disc)}</small>` : ''}${s.markup ? `<small>с наценкой ${money(s.markup)}</small>` : ''}</div>
    <div class="kv"><span>Первый взнос ${s.downPct}%${s.downN > 1 ? ' · ' + s.downN + ' × ' + money((s.downTotal - s.dep) / s.downN) : ''}</span><b>${money(s.downTotal)}</b></div>
    ${s.n ? `<div class="kv"><span>${s.n} ${plural(s.n, 'платёж', 'платежа', 'платежей')} ${everyName(s.every)}</span><b>${s.n1 && s.n2 ? money(s.inst[0].a) + ' / ' + money(s.inst[s.inst.length - 1].a) : money(s.perInst)}</b></div>
    <div class="kv"><span>Последний платёж</span><b>${dmy(s.end)}</b></div>` : ''}
    ${bar(s)}
  </div>
  <details class="sched" open><summary>График платежей · ${s.rows.length} ${plural(s.rows.length, 'строка', 'строки', 'строк')}</summary>${schedTable(s)}</details>
  <div id="exu">${extrasHtml(s.net, u.pid, u.t)}</div>
  <div class="calc-a">${u.st === 'a' && c.price ? `<button class="btn gold wide" data-act="addcalc" data-key="${u.key}">${on ? ic('check') + 'Обновить в КП' : ic('plus') + 'Добавить в КП с этим планом'}</button>` : (u.st === 'a' ? '' : '<div class="muted">' + (u.st === 'r' ? 'Юнит в резерве' : 'Юнит продан') + '</div>')}
  ${on ? `<a class="btn line wide" href="#/offer">Открыть конструктор КП ${ic('arrow')}</a>` : ''}</div>`;
}
function bar(s){
  const segs = [['dep', 'Депозит', s.dep], ['down', 'Первый взнос', s.downTotal - s.dep], ['pre', 'До ключей', s.rows.filter(r => r.k === 'pre').reduce((a, r) => a + r.a, 0)], ['inst', 'Рассрочка', s.rows.filter(r => r.k === 'inst').reduce((a, r) => a + r.a, 0)], ['post', 'После ключей', s.rows.filter(r => r.k === 'post').reduce((a, r) => a + r.a, 0)]].filter(x => x[2] > 0.5);
  return `<div class="bar">${segs.map(([k, , a]) => `<i class="b-${k}" style="flex:${a}"></i>`).join('')}</div><div class="legend">${segs.map(([k, n, a]) => `<span><i class="b-${k}"></i>${n} ${Math.round(a / s.total * 100)}%</span>`).join('')}</div>`;
}
function schedTable(s){
  return `<table class="st"><thead><tr><th>Дата</th><th>Платёж</th><th>Сумма</th><th>Остаток</th></tr></thead><tbody>${s.rows.map(r => `<tr class="k-${r.k}"><td>${dmy(r.d)}</td><td>${esc(r.l)}</td><td>${money(r.a)}</td><td>${money(r.left)}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="2">Итого</td><td>${money(s.total)}</td><td></td></tr></tfoot></table>`;
}
/* A new periodicity keeps the term in months, so the last payment stays put:
   36 monthly payments become 12 quarterly ones (not 36 quarters), 5 quarterly after keys become 15 monthly. */
function setEvery(P, e){
  const o = Math.max(1, num(P.every) || 1); e = Math.max(1, e || 1);
  if (num(P.after) > 0) {P.afterM = P.afterM || num(P.after) * o; P.after = Math.max(1, Math.round(P.afterM / e))}
  if (num(P.n) > 0) {P.nM = P.nM || num(P.n) * o; P.n = Math.max(1, Math.round(P.nM / e))}
  P.every = e;
}
function calcInput(e){
  const k = e.target.dataset.c; if (!k || !CALC) return;
  const v = e.target.value;
  if (k === 'unf') {const u = UK[CALC.key]; CALC.unf = v === '1'; CALC.price = CALC.unf ? u.unf : u.price}
  else if (k === 'price') CALC.price = num(v);
  else if (['keysDate', 'start'].includes(k)) CALC.plan[k] = v;
  else if (k === 'every') setEvery(CALC.plan, num(v));
  else {CALC.plan[k] = num(v); if (k === 'after') delete CALC.plan.afterM; if (k === 'n') delete CALC.plan.nM}
  if (k === 'down') {const b = $('#downv'); if (b) b.textContent = v + '%'}
  if (e.type === 'change' || k !== 'down') refreshCalc(e.target);
}
function refreshCalc(focusEl){
  const box = $('#calc'), u = CALC && UK[CALC.key]; if (!box || !u) return;
  const k = focusEl && focusEl.dataset.c, open = $('.sched', box) && $('.sched', box).open;
  box.innerHTML = calcHtml(u); if (open === false && $('.sched', box)) $('.sched', box).open = false;
  if (k) {const el = $('[data-c="' + k + '"]', box); if (el && el.type !== 'range' && el.tagName !== 'SELECT') {el.focus(); try {const l = el.value.length; el.setSelectionRange && el.type === 'text' && el.setSelectionRange(l, l)} catch (x) {}}}
  if (inOffer(CALC.key)) {const it = OFFER.items.find(i => i.key === CALC.key); it.price = CALC.price; it.unf = CALC.unf; it.plan = {...CALC.plan}; saveDraft()}
}

/* ---------- projects ---------- */
function projectsView(){return projectView('yl')}
const mapUrl = p => p.geo ? 'https://www.google.com/maps?q=' + p.geo.join(',') : '';
/* ---------- interactive site plan: the price-list render with every unit pinned and coloured by status ---------- */
const SPB = {};
const VST = ST;
const bname = b => 'Юнит ' + b;
const vunit = (p, b) => UNITS.find(u => u.pid === p.id && u.blk === b);
function spMap(p, o = {}){
  const sp = p.splan, sel = o.sel || '';
  const plots = Object.entries(sp.shapes).map(([b, pts]) => {const u = vunit(p, b); return `<polygon class="plot st-${u ? u.st : 'a'}${sel === b ? ' on' : ''}${o.only && o.only !== b ? ' dim' : ''}" points="${pts}" data-v="${esc(b)}"${o.act ? ` data-act="${o.act}" data-p="${p.id}" data-b="${esc(b)}"` : ''}><title>${esc(bname(b))}${u ? ': ' + esc(typeOf(u).name) + ', ' + esc(VST[u.st] || '') : ''}</title></polygon>`}).join('');
  const pins = Object.entries(sp.pins).map(([b, [x, y]]) => {const u = vunit(p, b); if (!u || (o.only && o.only !== b)) return '';
    const tag = o.act ? 'button' : 'span';
    return `<${tag} class="vb st-${u.st}${sel === b ? ' on' : ''}" style="left:${(x / sp.w * 100).toFixed(2)}%;top:${(y / sp.h * 100).toFixed(2)}%" data-v="${esc(b)}"${o.act ? ` type="button" data-act="${o.act}" data-p="${p.id}" data-b="${esc(b)}" aria-label="${esc(bname(b))}: ${esc(VST[u.st])}"` : ''}><b data-notr>${esc(b)}</b><span>${esc(VST[u.st])}</span></${tag}>`}).join('');
  return `<div class="sp-map${o.only ? ' sp-one' : ''}" style="aspect-ratio:${sp.w}/${sp.h}"><img src="${o.big && sp.img2 ? 'img/' + sp.img2 + '.jpg' : img(sp.img, o.small ? 1 : 0)}" alt="Генплан ${esc(p.name)}" width="${sp.w}" height="${sp.h}" draggable="false"><svg viewBox="0 0 ${sp.w} ${sp.h}" preserveAspectRatio="none" aria-hidden="${o.act ? 'false' : 'true'}">${plots}</svg>${pins}${o.only || !sp.title ? '' : `<div class="sp-tt"><b data-notr>${esc(p.name)}</b><span>${esc(sp.title)}</span></div>`}</div>`;
}
const spLegend = () => `<div class="sp-leg"><span class="st-a">Свободен</span><span class="st-r">Резерв</span><span class="st-s">Продан</span></div>`;
function splanHtml(p, pub){
  if (!p || !p.splan) return '';
  const sel = SPB[p.id] || '', n = st => p.units.filter(u => u.st === st).length;
  return `<div class="splan${pub ? ' pub' : ''}" data-sp="${p.id}"><div class="sp-l">${spMap(p, {sel, act:'spb'})}
    <div class="sp-bar">${spLegend()}<span class="sp-cnt">Свободно <b>${n('a')}</b> из ${p.units.length}</span><button class="btn sm line" type="button" data-act="spfull" data-p="${p.id}">${ic('full')} На весь экран</button></div></div>
    <div class="sp-side">${spSide(p, sel, pub)}</div></div>`;
}
function spRow(p, u, pub){
  return `<button type="button" class="sp-r st-${u.st}" data-act="spb" data-p="${p.id}" data-b="${esc(u.blk)}"><i data-notr>${esc(u.blk)}</i><span><b>${esc(typeOf(u).name)}</b><small>${esc(u.rooms)} · ${esc(m2(u.net))} · всего ${esc(m2(u.total))}</small></span><em>${u.st === 'a' ? (pub ? VST.a : u.price ? money(u.price) : 'по запросу') : VST[u.st]}</em></button>`;
}
function spSide(p, sel, pub){
  const u = sel && vunit(p, sel);
  if (!u) {const us = [...p.units].map(x => UK[p.id + ':' + x.id]).sort((a, b) => (a.st === 'a' ? 0 : a.st === 'r' ? 1 : 2) - (b.st === 'a' ? 0 : b.st === 'r' ? 1 : 2) || ncmp(a.blk, b.blk));
    return `<div class="sp-h"><b>Выберите юнит на генплане</b><span>Нажмите на номер. Зелёные — свободны.</span></div><div class="sp-list">${us.map(x => spRow(p, x, pub)).join('')}</div>${pub ? `<button class="btn gold wide" data-act="reg">Получить доступ к ценам и КП ${ic('arrow')}</button>` : ''}`}
  const t = typeOf(u), href = `#/u/${p.id}/${encodeURIComponent(u.id)}`;
  return `<article class="sp-card st-${u.st}"><div class="sp-ph" style="background-image:url(${img(cover(u), 1)})"><span class="chip st-${u.st}">${esc(VST[u.st])}</span><button type="button" class="sp-x" data-act="spb" data-p="${p.id}" data-b="${esc(u.blk)}" aria-label="Закрыть">${ic('x')}</button></div>
  <div class="sp-cb"><div class="eyebrow dk">${esc(t.cat)}</div><h3>${esc(bname(u.blk))} <i>${esc(t.name)}</i></h3>
  <div class="sp-f"><div><b>${esc(m2(u.net))}</b><span>жилая</span></div><div><b>${esc(m2(u.ter))}</b><span>терраса</span></div><div><b>${esc(m2(u.roof || u.gar))}</b><span>${u.roof ? 'сад на крыше' : 'сад'}</span></div><div><b>${esc(m2(u.total))}</b><span>всего</span></div></div>
  <p>${esc(u.rooms)} · ${esc(u.floor)} · ${esc('парковка ' + m2(u.park))}</p>
  ${pub ? `<button class="btn gold wide" data-act="reg">Цена и КП после регистрации ${ic('arrow')}</button>` : `<div class="sp-pr"><span>Цена</span><b>${u.st === 's' ? 'Продан' : u.price ? money(u.price) : 'по запросу'}</b></div>
  <div class="sp-a"><a class="btn sm gold" href="${href}">${ic('eye')} Открыть юнит</a>${u.st === 'a' ? `<a class="btn sm line" href="${href}" data-act="tocalc">${ic('calc')} Расчёт и КП</a>` : ''}</div>`}
  </div></article><button type="button" class="lnk sp-all" data-act="spb" data-p="${p.id}" data-b="${esc(u.blk)}">${ic('back')} Все юниты</button>`;
}
function miniPlan(u){
  const p = PJ[u.pid]; if (!p.splan) return '';
  return `<div class="mp-mini" role="button" tabindex="0" data-act="spfull" data-p="${p.id}" data-b="${esc(u.blk)}" aria-label="Открыть генплан">${spMap(p, {sel:u.blk, only:u.blk, small:true})}</div><p class="muted">${esc(typeOf(u).blocks)} · ${esc(u.floor)}. Нажмите, чтобы открыть генплан целиком.</p>`;
}
/* full-screen plan with zoom (buttons, wheel, pinch) and drag to pan */
let SPZ = null;
function spFull(pid, b){
  const p = PJ[pid]; if (b) SPB[pid] = b;
  showDlg(`<div class="spz" data-sp="${pid}"><div class="spz-h"><div><b>Генплан ${esc(p.name)}</b>${spLegend()}</div><div class="spz-z"><button type="button" data-act="spzoom" data-z="-1" aria-label="Уменьшить">−</button><button type="button" data-act="spzoom" data-z="0" aria-label="Весь план">${ic('full')}</button><button type="button" data-act="spzoom" data-z="1" aria-label="Увеличить">+</button></div></div>
  <div class="spz-v" id="spzv"><div class="spz-in" id="spzin">${spMap(p, {sel:SPB[pid] || '', act:'spzb', big:true})}</div></div><div class="spz-i" id="spzi">${spzInfo(p)}</div></div>`, 'spzd');
  SPZ = {s:1, x:0, y:0, pid}; spzApply(); spzBind();
}
function spzInfo(p){
  const u = SPB[p.id] && vunit(p, SPB[p.id]); if (!u) return '<span class="muted">Нажмите на юнит, чтобы увидеть площади и статус. Колесо мыши или два пальца — масштаб.</span>';
  return `<span class="vb-i st-${u.st}" data-notr>${esc(u.blk)}</span><div><b>${esc(bname(u.blk))} · ${esc(typeOf(u).name)}</b><small>${esc(u.rooms)} · ${esc(m2(u.net))} жилая · всего ${esc(m2(u.total))}</small></div><em class="st-${u.st}">${esc(VST[u.st])}${!ME || u.st === 's' ? '' : ' · ' + (u.price ? money(u.price) : 'цена по запросу')}</em>${ME ? `<a class="btn sm gold" href="#/u/${p.id}/${encodeURIComponent(u.id)}">Открыть</a>` : `<button class="btn sm gold" data-act="reg">Доступ к ценам</button>`}`;
}
function spzApply(){
  const v = $('#spzv'), inn = $('#spzin'); if (!v || !inn || !SPZ) return;
  const W = v.clientWidth, H = v.clientHeight, w = inn.offsetWidth * SPZ.s, h = inn.offsetHeight * SPZ.s;
  SPZ.x = w <= W ? (W - w) / 2 : Math.min(0, Math.max(W - w, SPZ.x)); SPZ.y = h <= H ? (H - h) / 2 : Math.min(0, Math.max(H - h, SPZ.y));
  inn.style.transform = `translate(${SPZ.x}px,${SPZ.y}px) scale(${SPZ.s})`; v.classList.toggle('zoomed', SPZ.s > 1.01);
}
function spzZoom(f, cx, cy){
  const v = $('#spzv'); if (!v) return; const r = v.getBoundingClientRect();
  cx = cx == null ? r.width / 2 : cx - r.left; cy = cy == null ? r.height / 2 : cy - r.top;
  const s = Math.min(4, Math.max(1, SPZ.s * f)), k = s / SPZ.s;
  SPZ.x = cx - (cx - SPZ.x) * k; SPZ.y = cy - (cy - SPZ.y) * k; SPZ.s = s; spzApply();
}
function spzBind(){
  const v = $('#spzv'); if (!v) return; const pts = new Map(); let last = null, moved = 0;
  v.addEventListener('wheel', e => {e.preventDefault(); spzZoom(e.deltaY < 0 ? 1.2 : 1 / 1.2, e.clientX, e.clientY)}, {passive:false});
  v.addEventListener('pointerdown', e => {pts.set(e.pointerId, {x:e.clientX, y:e.clientY}); moved = 0; last = null});
  v.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; const pr = pts.get(e.pointerId); pts.set(e.pointerId, {x:e.clientX, y:e.clientY});
    if (pts.size === 2) {const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (last) spzZoom(d / last, (a.x + b.x) / 2, (a.y + b.y) / 2); last = d; moved = 9; return}
    const dx = e.clientX - pr.x, dy = e.clientY - pr.y; moved += Math.abs(dx) + Math.abs(dy);
    if (SPZ.s > 1.01 && moved > 6) {if (!v.hasPointerCapture(e.pointerId)) v.setPointerCapture(e.pointerId); SPZ.x += dx; SPZ.y += dy; spzApply()}
  });
  const up = e => {pts.delete(e.pointerId); if (pts.size < 2) last = null; if (moved > 6) {v._drag = Date.now()}};
  v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up);
  v.addEventListener('dblclick', e => spzZoom(SPZ.s > 1.5 ? 1 / SPZ.s : 2, e.clientX, e.clientY));
}
window.addEventListener('resize', () => {if (SPZ && $('#spzv')) spzApply()});
/* hover: light up the unit pin */
document.addEventListener('pointerover', e => {const t = e.target.closest && e.target.closest('.sp-map [data-v]'); const m = t && t.closest('.sp-map'); $$('.sp-map .hv').forEach(x => x.classList.remove('hv')); if (m) $$('[data-v="' + t.dataset.v + '"]', m).forEach(x => x.classList.add('hv'))});
function projectView(pid){
  const p = PJ[pid]; if (!p) return head('Проект не найден', '');
  const a = avail(p), us = UNITS.filter(u => u.pid === p.id).sort((x, y) => ncmp(x.id, y.id));
  return `<section class="phero" style="background-image:linear-gradient(90deg,rgba(23,25,29,.82),rgba(23,25,29,.25) 70%),url(${img(p.hero)})"><div><img class="plogo" src="img/logo-yl-w.png" alt="YeniLand"><div class="eyebrow">${esc(p.place)} · ${esc(p.status)}</div><h1>${esc(p.name)} <i>${esc(p.sub)}</i></h1><p>${esc(p.lead)}</p>
  <div class="pacts"><a class="btn sm gold" href="#/units">${ic('grid')} Свободные юниты · ${a.length}</a><a class="btn sm ghost-w" href="${p.folder}" target="_blank" rel="noopener">${ic('folder')} Материалы на Drive</a>${p.geo ? `<a class="btn sm ghost-w" href="${mapUrl(p)}" target="_blank" rel="noopener">${ic('pin')} На карте</a>` : ''}</div></div></section>
  <div class="pfacts">${p.facts.map(([b, s]) => `<div><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('')}</div>
  <div class="pcols"><section class="card"><h3>О проекте</h3>${p.about.map(x => `<p>${esc(x)}</p>`).join('')}</section>
  <section class="card"><h3>Почему клиенту стоит купить</h3><ul class="inv">${p.inv.map(([t, x]) => `<li><b>${esc(t)}</b><span>${esc(x)}</span></li>`).join('')}</ul></section></div>
  ${p.splan ? `<section class="card"><div class="ch"><h3>Генплан · наличие по юнитам</h3></div>${splanHtml(p)}</section>` : ''}
  <section class="card"><div class="ch"><h3>Все юниты · свободно ${a.length} из ${us.length}</h3><a href="#/units">Карточки юнитов ${ic('arrow')}</a></div>
  <div class="scroll"><table class="ut vtab"><thead><tr><th>Юнит</th><th>Тип</th><th>Жилая</th><th>Терраса</th><th>Сад на крыше</th><th>Сад</th><th>Парковка</th><th>Всего</th><th class="r">Цена</th><th>Статус</th></tr></thead><tbody>${us.map(u => `<tr class="st-${u.st}"><td><a href="#/u/${p.id}/${encodeURIComponent(u.id)}"><b>${esc(VN(u))}</b></a></td><td>${esc(typeOf(u).name)}<small>${esc(u.rooms)}</small></td><td class="nw">${esc(m2(area(u)))}</td><td class="nw">${esc(m2(u.ter))}</td><td class="nw">${esc(m2(u.roof)) || '—'}</td><td class="nw">${esc(m2(u.gar)) || '—'}</td><td class="nw">${esc(m2(u.park))}</td><td class="nw">${esc(m2(u.total))}</td><td class="r nw">${u.st === 's' ? '—' : u.price ? money(u.price) : 'по запросу'}</td><td><span class="stb st-${u.st}">${VST[u.st]}</span></td></tr>`).join('')}</tbody></table></div>
  <p class="muted">Площади и цены — по прайс-листу YeniLand на Google Drive. Цены в фунтах стерлингов.</p></section>
  ${p.roi ? `<section class="card"><h3>Доходность от аренды</h3><div class="scroll"><table class="ut"><thead><tr><th>Тип</th><th class="r">Цена, £</th><th class="r">Сутки, £</th><th class="r">Месяц, £</th><th class="r">Год, £</th><th class="r">Доходность</th></tr></thead><tbody>${p.roi.map(r => `<tr><td><b>${esc(r[0])}</b></td>${r.slice(1).map(x => `<td class="r nw">${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="muted">${esc(p.roiNote)}</p></section>` : ''}
  <section class="card"><h3>Четыре типа юнитов</h3><div class="vtypes in">${p.types.map(t => `<article class="vt"><button class="vt-ph" data-act="lb" data-list="${esc(t.ext.join(','))}" data-i="0" style="background-image:url(${img(t.ext[0], 1)})" aria-label="${esc(t.name)}"><span class="tag">${esc(t.blocks)}</span></button><div class="vt-b"><div class="eyebrow dk">${esc(t.cat)}</div><h3>${esc(t.name)}</h3><p>${esc(t.desc)}</p><ul>${t.feat.map(f => `<li>${ic('check')}${esc(f)}</li>`).join('')}</ul><div class="plans sm">${t.plans.map(([s, c], i) => `<figure><button data-act="lb" data-list="${esc(t.plans.map(x => x[0]).join(','))}" data-i="${i}" style="background-image:url(${img(s, 1)})" aria-label="${esc(c)}"></button><figcaption>${esc(c)}</figcaption></figure>`).join('')}</div></div></article>`).join('')}</div></section>
  <section class="card"><h3>Инфраструктура и качество</h3><ul class="amen two">${p.amen.map(x => `<li>${ic('check')}${esc(x)}</li>`).join('')}</ul></section>
  <section class="card"><div class="ch"><h3>Расположение</h3>${p.geo ? `<a href="${mapUrl(p)}" target="_blank" rel="noopener">${ic('pin')} Открыть на карте</a>` : ''}</div><div class="near">${p.near.map(([t, n]) => `<div><b>${esc(t)}</b><span>${esc(n)}</span></div>`).join('')}</div><p class="muted">${esc(p.geoNote || '')}</p></section>
  ${p.progress && p.progress.length ? `<section class="card"><div class="ch"><h3>Ход строительства</h3><a href="${p.progressFolder || p.folder}" target="_blank" rel="noopener">${ic('folder')} Все фото на Drive</a></div><div class="prog">${p.progress.map(([g, d], i) => `<figure><button data-act="lb" data-list="${esc(p.progress.map(x => x[0]).join(','))}" data-i="${i}" style="background-image:url(${img(g, 1)})" aria-label="${esc(d)}"></button><figcaption>${esc(d)}</figcaption></figure>`).join('')}</div><p class="muted">${esc(p.progressNote || '')}</p></section>` : ''}
  ${p.masterplan ? `<section class="card"><h3>Генплан из прайс-листа</h3><div class="mps">${[p.masterplan, p.masterplan2].filter(Boolean).map((m, i, l) => `<button class="mp" data-act="lb" data-list="${esc(l.join(','))}" data-i="${i}"><img src="${img(m, 1)}" alt="Генплан ${esc(p.name)}"></button>`).join('')}</div><p class="muted">${esc(p.mapNote || '')}</p></section>` : ''}
  <section class="card"><h3>Галерея</h3>${gallery(p.gallery, 'g7')}</section>`;
}
/* ---------- offer builder ---------- */
function offerView(){
  const o = OFFER;
  if (!o.items.length) return head('Конструктор КП', 'Соберите коммерческое предложение для клиента') + `<div class="emptybig">${ic('calc')}<h3>В КП пока нет юнитов</h3><p>Откройте список юнитов, выберите юнит и настройте рассрочку — он появится здесь.</p><a class="btn gold" href="#/units">Перейти к юнитам ${ic('arrow')}</a></div>`;
  const tot = offerTotal(o);
  return head('Конструктор КП', 'Без персональных данных клиента: в КП только объекты, цены и график оплаты', `<div class="vh-a"><button class="btn line" data-act="newkp">Новое КП</button></div>`) + `
  <div class="kp"${FX.attr(o)}>
    <div class="kp-l">
      <section class="card"><h3>Оформление</h3>
        <div class="brandpick">
          <label class="bp ${o.brand !== 'agent' ? 'on' : ''}"><input type="radio" name="brand" value="oz" ${o.brand !== 'agent' ? 'checked' : ''}><div class="bp-ph ig"><img src="img/logo-yl-w.png" alt=""></div><b>С логотипом YeniLand</b><span>Логотип и данные застройщика + ваши контакты</span></label>
          <label class="bp ${o.brand === 'agent' ? 'on' : ''}"><input type="radio" name="brand" value="agent" ${o.brand === 'agent' ? 'checked' : ''}><div class="bp-ph ag">${ME.logo ? `<img src="${ME.logo}" alt="">` : `<b>${esc(ME.agency || 'Ваше агентство')}</b>`}</div><b>Без логотипа застройщика</b><span>Под брендом вашего агентства: без названия и контактов застройщика</span></label>
        </div>
        ${o.brand === 'agent' && !ME.logo ? `<p class="hint">Загрузите логотип агентства в <a href="#/me">профиле</a> — он появится на обложке. Без него на обложке будет название агентства.</p>` : ''}
        <div class="kplang"><span>Язык КП, PDF и текста для WhatsApp</span><div class="seg" data-notr>${I18.LANGS.map(([k, n]) => `<button type="button" data-act="kplang" data-l="${k}" aria-pressed="${kpLang() === k}">${n}</button>`).join('')}</div></div>
        ${FX.box(o)}
        <label class="fl"><span>Название КП (видите только вы)</span><input data-o="title" value="${esc(o.title)}" placeholder="Например: дуплексы 2+1 с садом на крыше"></label>
        <label class="fl"><span>Комментарий для клиента (необязательно)</span><textarea data-o="note" rows="3" placeholder="Например: бутик-комплекс из 42 юнитов в 3 минутах от моря, бассейн 630 м², крытая парковка.">${esc(o.note)}</textarea></label>
        <div class="checks">${[['project', 'Страница о проекте и генплан'], ['plans', 'Планировки'], ['schedule', 'Полный график платежей'], ['extras', 'Дополнительные расходы (НДС, сборы)']].map(([k, n]) => `<label><input type="checkbox" data-show="${k}" ${o.show[k] ? 'checked' : ''}> ${n}</label>`).join('')}</div>
      </section>
      ${o.items.map((it, i) => kpItem(it, i)).join('')}
      ${o.items.length ? kpExtras(o) : ''}
    </div>
    <aside class="kp-r"><section class="card sticky">
      <h3>Итого по КП</h3>
      <ul class="kpsum">${o.items.map(it => {const u = UK[it.key], s = schedule(it.price, it.plan); return `<li><span>${esc(uname(u))}</span><b>${money(s.total)}</b></li>`}).join('')}</ul>
      <div class="kptot"><span>${o.items.length} ${plural(o.items.length, 'объект', 'объекта', 'объектов')}</span><b>${money(tot)}</b></div>
      ${o.items.length ? (() => {const ex = o.items.reduce((a, it) => {const u = UK[it.key]; return a + (u ? extrasTotal(extrasFor(u.pid, schedule(it.price, it.plan).net, u.t)) : 0)}, 0); return `<div class="kpex"><span>Расходы покупателя ≈</span><b>${money(ex)}</b></div><div class="kptot all"><span>Всего с расходами</span><b>${money(tot + ex)}</b></div>`})() : ''}
      <button class="btn gold wide" data-act="pdf">${ic('pdf')} Скачать PDF</button>
      <button class="btn line wide" data-act="preview">${ic('eye')} Предпросмотр</button>
      <button class="btn wa wide" data-act="wa">${ic('wa')} Отправить в WhatsApp</button>
      <button class="btn ghost wide" data-act="savekp">Сохранить в «Мои КП»</button>
      <p class="muted">${o.brand !== 'agent' ? 'PDF собирается прямо в браузере: с логотипом YeniLand.' : `PDF собирается прямо в браузере, под брендом агентства: <b data-notr>${esc(ME.agency || '')}</b>`}</p>
    </section></aside>
  </div>`;
}
function kpExtras(o){
  if (o.items.length === 1) {const it = o.items[0], u = UK[it.key]; return `<section class="card">${extrasHtml(schedule(it.price, it.plan).net, u.pid, u.t)}</section>`}
  const rows = o.items.map(it => {const u = UK[it.key], net = schedule(it.price, it.plan).net, ex = extrasFor(u.pid, net, u.t); return {u, net, ex, tot:extrasTotal(ex)}});
  const all = rows.reduce((a, r) => a + r.tot, 0), first = rows[0].ex;
  return `<section class="card"><section class="exbox"><div class="ex-h"><div><span class="eyebrow dk">Расходы покупателя сверх цены</span><h3>≈ ${money(all)}</h3><small>по всем объектам КП</small></div>
    <div class="ex-o"><div class="seg sm" data-ex="first"><button aria-pressed="${EXO().first}" data-v="1">Первая недвижимость в ТРСК · 4%</button><button aria-pressed="${!EXO().first}" data-v="0">Не первая · 5,5%</button></div>
    <label class="fl sm"><span>Юрист за объект, £</span><input type="number" min="0" step="100" data-ex="lawyer" value="${EXO().lawyer}"></label></div></div>
    <div class="scroll"><table class="ut ex-tab"><thead><tr><th>Объект</th>${first.map(e => `<th class="r">${esc(e.n.replace(/\s*\(.*\)/, ''))}${e.pct ? ' ' + PC(e.pct) : ''}</th>`).join('')}<th class="r">Итого</th></tr></thead><tbody>${rows.map(r => `<tr><td><b>${esc(uname(r.u))}</b><small>${money(r.net)}</small></td>${r.ex.map(e => `<td class="r nw">${money(e.amt)}</td>`).join('')}<td class="r nw"><b>${money(r.tot)}</b></td></tr>`).join('')}</tbody></table></div>
    <p class="muted">Ориентировочный расчёт от цены по договору. Титул: ставка Тапу для иностранного покупателя 4% за первую недвижимость и 5,5% за вторую (сниженная ставка до 05.01.2027). Платится при переоформлении, по ставке на эту дату.</p></section></section>`;
}
function kpItem(it, i){
  const u = UK[it.key]; if (!u) return '';
  const s = schedule(it.price, it.plan), t = typeOf(u);
  return `<section class="card kpi"><div class="kpi-h"><img src="${img(cover(u), 1)}" alt=""><div><div class="eyebrow dk">${esc(PJ[u.pid].name)} · ${esc(t.name)}</div><h3>${esc(VN(u))}</h3><p>${esc([u.rooms, m2(area(u)) + ' жилая', 'всего ' + m2(u.total)].join(' · '))}</p></div>
  <div class="kpi-a"><a class="btn sm line" href="#/u/${u.pid}/${encodeURIComponent(u.id)}">${ic('edit')} Рассрочка</a><button class="mini" data-act="rm" data-key="${u.key}" title="Убрать из КП">${ic('trash')}</button></div></div>
  <div class="kpi-b"><div><span>Цена${u.price ? '' : ' (введена агентом)'}</span><b>${money(s.price)}</b></div>${s.disc ? `<div><span>Скидка</span><b>− ${money(s.disc)}</b></div>` : ''}<div><span>План</span><b>${esc((PLANS[it.plan.id] || {}).n || 'Свой')}</b></div><div><span>Первый взнос</span><b>${money(s.downTotal)}</b></div>${s.n ? `<div><span>Платежи</span><b>${instText(s)}</b></div>` : ''}</div>
  <p class="muted">${esc(planSummary(s))}${s.n ? ', до ' + dmy(s.end) : ''}.</p></section>`;
}

/* ---------- my offers ---------- */
function offersView(){
  return head('Мои КП', OFFERS.length ? OFFERS.length + ' ' + plural(OFFERS.length, 'предложение', 'предложения', 'предложений') : 'Сохранённые предложения появятся здесь') +
  (OFFERS.length ? `<div class="olist">${OFFERS.map(o => `<article class="oc"><div class="oc-ph" style="background-image:url(${img(UK[o.items[0] && o.items[0].key] ? cover(UK[o.items[0].key]) : PJ.yl.hero, 1)})"></div><div class="oc-b"><b>${esc(offerName(o))}</b><span${FX.attr(o)}>${o.items.length} ${plural(o.items.length, 'объект', 'объекта', 'объектов')} · ${money(offerTotal(o))} · ${o.brand !== 'agent' ? 'с логотипом' : 'без логотипа'}</span><small>${fdate(o.updated)} · ${o.status === 'sent' ? 'отправлено' : 'черновик'}</small></div>
  <div class="oc-a"><button class="btn sm line" data-act="open" data-id="${o.id}">${ic('edit')} Открыть</button><button class="btn sm line" data-act="dup" data-id="${o.id}">${ic('copy')} Копия</button><button class="mini" data-act="del" data-id="${o.id}" title="Удалить">${ic('trash')}</button></div></article>`).join('')}</div>`
  : `<div class="emptybig">${ic('doc')}<h3>Пока нет сохранённых КП</h3><p>Соберите первое предложение в конструкторе.</p><a class="btn gold" href="#/units">Начать подбор</a></div>`);
}

/* ---------- materials & profile ---------- */
function docsView(){
  const p = PJ.yl;
  return head('Материалы застройщика', 'Каталоги, прайс-лист, рендеры, планировки, ход стройки и видео на Google Drive YeniLand') + `<div class="docs">${(p.docs || []).map(([n, d, g, u]) => `<a class="card dc" href="${u}" target="_blank" rel="noopener"><div class="dc-ph" style="background-image:url(${img(g, 1)})"></div><h3>${esc(n)}</h3><p>${esc(d)}</p><span class="dc-go">${ic(/\/file\//.test(u) ? 'pdf' : 'folder')} Открыть на Google Drive</span></a>`).join('')}
  <a class="card dc" href="${D.company.drive}" target="_blank" rel="noopener"><div class="dc-ph" style="background-image:url(${img('aerial', 1)})"></div><h3>Весь диск YeniLand</h3><p>Все папки застройщика на 5 языках: каталоги, рендеры, планировки, видео, документы</p><span class="dc-go">${ic('folder')} Открыть Google Drive</span></a></div>
  <section class="card"><h3>Условия оплаты</h3><div class="scroll"><table class="ut"><thead><tr><th>План</th><th>Условия</th></tr></thead><tbody>${D.plans.map(x => `<tr><td><b>${esc(x.n)}</b></td><td>${esc(x.t)}</td></tr>`).join('')}</tbody></table></div><p class="muted">По прайс-листу YeniLand: первый взнос 35% и 24 ежемесячных платежа. Цены и статусы менеджер меняет в админке, они сразу появляются у всех агентов.</p></section>
  <section class="card"><h3>Дополнительные расходы покупателя</h3><div class="scroll"><table class="ut"><thead><tr><th>Платёж</th><th>Размер</th><th>Когда</th></tr></thead><tbody>${D.extras.map(e => `<tr><td>${esc(e.n)}</td><td>${e.id === 'title' ? '4% за первую недвижимость, 5,5% за вторую' : e.pct ? PC(e.pct) + ' от цены' : e.gbp ? 'от ' + money(e.gbp) : esc(e.text)}</td><td>${esc(e.when)}</td></tr>`).join('')}</tbody></table></div><p class="muted">Ориентировочный расчёт от цены по договору. Титул: ставка Тапу для иностранного покупателя 4% за первую недвижимость и 5,5% за вторую (сниженная ставка до 05.01.2027). Платится при переоформлении, по ставке на эту дату.</p></section>
  <section class="card"><h3>${esc(D.company.name)}</h3><div class="contacts">${D.company.phones.map(([ph, l]) => `<a href="https://wa.me/${ph.replace(/\D/g, '')}" target="_blank" rel="noopener">${ic('wa')} ${ph} <small>${esc(l)}</small></a>`).join('')}${D.company.emails.map(e => `<a href="mailto:${e}">${ic('doc')} ${e}</a>`).join('')}<a href="${D.company.site}" target="_blank" rel="noopener" data-notr>${ic('tour')} ${esc(D.company.siteName)}</a><span>${ic('pin')} ${esc(D.company.address)}</span></div></section>`;
}
function meView(){
  return head('Профиль', 'Эти данные попадают в КП как ваши контакты') + `<section class="card prof"><form id="proff">
  <div class="two"><label class="fl"><span>Имя</span><input name="fn" value="${esc(ME.fn)}"></label><label class="fl"><span>Фамилия</span><input name="ln" value="${esc(ME.ln)}"></label></div>
  <div class="two"><label class="fl"><span>Агентство</span><input name="agency" value="${esc(ME.agency)}"></label><label class="fl"><span>Должность</span><input name="role" value="${esc(ME.role || '')}" placeholder="Эксперт по недвижимости"></label></div>
  <div class="two"><label class="fl"><span>Телефон / WhatsApp (логин)</span><input value="${esc(ME.phone)}" disabled></label><label class="fl"><span>Email</span><input name="email" value="${esc(ME.email || '')}"></label></div>
  <div class="two"><label class="fl"><span>Город / страна</span><input name="city" value="${esc(ME.city || '')}"></label><label class="fl"><span>Сайт или Instagram</span><input name="web" value="${esc(ME.web || '')}"></label></div>
  <div class="logo-up"><div class="lp">${ME.logo ? `<img src="${ME.logo}" alt="Логотип">` : ic('img')}</div><div><b>Логотип агентства</b><span>Для КП без логотипа застройщика. PNG или JPG, лучше на прозрачном фоне.</span><label class="btn sm line"><input type="file" accept="image/*" id="logof" hidden> Загрузить</label>${ME.logo ? '<button type="button" class="btn sm ghost" data-act="rmlogo">Убрать</button>' : ''}</div></div>
  <button class="btn gold">Сохранить</button></form></section>`;
}

/* ---------- PDF / share ---------- */
let DL = null; try {if (window.claude && window.claude.use) window.claude.use('downloads').then(x => DL = x).catch(() => {})} catch (e) {}
const TR = {а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'};
const latin = s => String(s).replace(/[а-яё]/gi, c => {const l = TR[c.toLowerCase()] || ''; return c === c.toLowerCase() ? l : l.charAt(0).toUpperCase() + l.slice(1)}).replace(/№\s*/g, 'No ').replace(/[^\w.\- ]+/g, ' ').replace(/\s+/g, ' ').trim();
const fname = () => ('KP ' + latin(offerName(OFFER)).slice(0, 60) + ' ' + fdate(today())).trim().replace(/ /g, '_') + '.pdf';
async function buildPdf(){
  const ctx = {D, PJ, UK, typeOf, kindOf, ulabel, phName, realFor, schedule, money, m2, dmy, extrasFor, specRows, planSummary, everyName, plural, PLANS, img, tr:s => I18.tr(s, kpLang()), pct:v => I18.pct ? I18.pct(v, kpLang()) : String(v).replace('.', ',') + '%'};
  toast('Собираю PDF…', 20000);
  try {const blob = await window.CCPDF.build(OFFER, ME, ctx); $('#toast').hidden = true; return blob}
  catch (e) {console.error(e); toast('Не удалось собрать PDF: ' + e.message, 5000); return null}
}
async function download(blob){
  const name = fname();
  if (DL) {try {await DL.save({filename:name, data:blob}); return true} catch (e) {if (e && /declin|cancel|abort/i.test(e.code || e.name || e.message || '')) return false}}
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); return true;
}
function waText(){
  const KL = kpLang(), T = x => I18.tr(x, KL), P = v => I18.pct ? I18.pct(v, KL) : v + '%';
  const cc = OFFER.brand !== 'agent', many = OFFER.items.length > 1, L = [];
  L.push('*' + T('Коммерческое предложение') + '*' + (cc ? '\nYeniLand · ' + T('Северный Кипр') : ' · ' + T('Северный Кипр')));
  OFFER.items.forEach((it, i) => {
    const u = UK[it.key]; if (!u) return; const s = schedule(it.price, it.plan), p = PJ[u.pid], t = typeOf(u);
    L.push('');
    L.push((many ? (i + 1) + '. ' : '🏠 ') + '*' + T(VN(u)) + ' · ' + t.name + '*');
    L.push(p.name + ' · ' + T(p.place) + ' · ' + T('Северный Кипр'));
    L.push([T(u.rooms), T(m2(area(u)) + ' жилая'), T('всего ' + m2(u.total))].join(' · '));
    L.push(uparts(u).map(T).join(' · '));
    if (u.unf) L.push(T(it.unf ? 'Без мебели' : 'С мебелью и техникой'));
    L.push('');
    L.push('💷 ' + T('Цена') + ': *' + money(s.total) + '*' + (s.disc ? ' (' + T('скидка') + ' ' + money(s.disc) + ')' : ''));
    if (!s.inst.length) {L.push('💳 ' + T('Оплата') + ' ' + P(100) + ': ' + (s.dep > 0.5 ? T('бронь') + ' ' + money(s.dep) + ', ' + T('остаток') + ' ' + money(s.total - s.dep) : money(s.total)) + ' ' + T('до') + ' ' + dmy(s.rows[s.rows.length - 1].d))}
    else {
      L.push('💳 ' + T('Рассрочка') + ':');
      if (s.dep > 0.5) L.push('• ' + T('бронь') + ': ' + money(s.dep) + ' — ' + T('сразу'));
      const dn = s.rows.filter(r => r.k === 'down');
      if (dn.length > 1) L.push('• ' + T('первый взнос') + ' ' + P(s.downPct) + ': ' + dn.length + ' × ' + money(dn[0].a) + ' ' + T('помесячно'));
      else if (dn.length) L.push('• ' + T('первый взнос') + ': ' + money(s.downTotal - s.dep) + ' — ' + T('до') + ' ' + dmy(dn[0].d) + (s.dep > 0.5 ? ' (' + T('вместе с бронью') + ' ' + P(s.downPct) + ')' : ' (' + P(s.downPct) + ')'));
      const pre = s.rows.filter(r => r.k === 'pre' || r.k === 'inst'), post = s.rows.filter(r => r.k === 'post');
      const pays = n => T(n + ' ' + plural(n, 'платёж', 'платежа', 'платежей'));
      if (pre.length) L.push('• ' + pays(pre.length) + ' ' + T('по') + ' ' + money(pre[0].a) + ' ' + T(everyName(s.every)) + (post.length || s.keysD ? ' ' + T('до ключей') : '') + ', ' + T('с') + ' ' + dmy(pre[0].d).slice(3));
      if (post.length) L.push('• ' + pays(post.length) + ' ' + T('по') + ' ' + money(post[0].a) + ' ' + T(everyName(s.every)) + ' ' + T('после ключей'));
      L.push('• ' + T('последний платёж') + ': ' + dmy(s.end));
    }
    if (OFFER.show.extras) {
      const ex = extrasFor(u.pid, s.net, u.t), et = extrasTotal(ex);
      L.push(''); L.push('🧾 ' + T('Расходы покупателя') + ' ≈ *' + money(et) + '*:');
      ex.forEach(e => L.push('• ' + T(e.n.replace(/\s*\(.*\)/, '')) + (e.pct ? ' ' + P(e.pct) : '') + ': ' + money(e.amt)));
      L.push(T('Цена + расходы') + ': *' + money(s.net + et) + '*');
    }
  });
  if (many) {L.push(''); L.push(T('Итого по предложению') + ': *' + money(offerTotal(OFFER)) + '*')}
  if (OFFER.note) {L.push(''); L.push('💬 ' + OFFER.note)}
  L.push(''); L.push('📎 ' + T('Фото, планировки, генплан и полный график платежей — в PDF.'));
  L.push(''); L.push(T('Ваш агент') + ': *' + [ME.fn, ME.ln].filter(Boolean).join(' ') + '*' + (ME.agency ? ', ' + ME.agency : ''));
  L.push('📞 ' + ME.phone + (ME.email ? '\n✉️ ' + ME.email : ''));
  return FX.wa(L.join('\n'), OFFER, {main:x => /^💷/.test(x) || x.startsWith(T('Итого по предложению'))});
}
async function doPdf(){if (!storeOffer()) return; const b = await buildPdf(); if (b && await download(b)) {storeOffer('sent'); toast('PDF скачан и сохранён в «Мои КП»')}}
let WAFILE = null;
const canShareFile = f => {try {return !!(navigator.canShare && navigator.share && navigator.canShare({files:[f]}))} catch (e) {return false}};
async function shareWa(){
  if (!WAFILE) return false;
  try {await navigator.share({files:[WAFILE], text:waText()}); dlgClose(); toast('КП отправлено'); return true}
  catch (e) {if (e && e.name === 'AbortError') {toast('Отправка отменена'); return true} return false}
}
async function doWa(){
  if (!storeOffer('sent')) return;
  const b = await buildPdf(); if (!b) return;
  WAFILE = new File([b], fname(), {type:'application/pdf'});
  const url = 'https://wa.me/?text=' + encodeURIComponent(waText());
  if (canShareFile(WAFILE)) {
    if (await shareWa()) return;
    showDlg(`<div class="wad"><h3>КП готово</h3><p>Нажмите кнопку — откроется меню «Поделиться». Выберите WhatsApp и чат клиента: PDF и краткое описание прикрепятся сами.</p><div class="wad-a"><button class="btn wa big" data-act="sharewa">${ic('wa')} Отправить PDF в WhatsApp</button></div></div>`);
    return;
  }
  await download(b);
  showDlg(`<div class="wad"><h3>Отправка в WhatsApp</h3><p>PDF скачан. Откройте WhatsApp, выберите клиента и прикрепите файл из «Загрузок». Текст с кратким описанием уже подставлен.</p><pre>${esc(waText())}</pre><div class="wad-a"><a class="btn wa" href="${url}" target="_blank" rel="noopener">${ic('wa')} Открыть WhatsApp</a><button class="btn line" data-act="copywa">${ic('copy')} Скопировать текст</button></div><p class="muted">На телефоне PDF прикрепляется к сообщению автоматически.</p></div>`);
}
async function preview(){
  if (!OFFER.items.length) return;
  const ctx = {D, PJ, UK, typeOf, kindOf, ulabel, phName, realFor, schedule, money, m2, dmy, extrasFor, specRows, planSummary, everyName, plural, PLANS, img, tr:s => I18.tr(s, kpLang()), pct:v => I18.pct ? I18.pct(v, kpLang()) : String(v).replace('.', ',') + '%'};
  showDlg('<div class="pv"><div class="pv-h"><b>Предпросмотр КП</b><span>Страницы A4 так, как их увидит клиент</span></div><div class="pv-p" id="pvp"><div class="spin"></div></div></div>', 'wide');
  try {const cs = await window.CCPDF.pages(OFFER, ME, ctx); const box = $('#pvp'); box.innerHTML = ''; cs.forEach(c => {const i = new Image(); i.src = c.toDataURL('image/jpeg', .8); box.appendChild(i)})}
  catch (e) {console.error(e); $('#pvp').textContent = 'Ошибка: ' + e.message}
}

/* ---------- dialogs & lightbox ---------- */
const dlg = $('#dlg');
let PENDING = null, GOCALC = false;
function showDlg(html, cls = ''){$('.dbody', dlg).innerHTML = html; dlg.className = 'dlg ' + cls; if (!dlg.open) dlg.showModal()}
function dlgClose(){if (dlg.open) dlg.close()}
function lightbox(list, i){
  const go = n => {i = (n + list.length) % list.length; $('#lbimg').src = img(list[i]); $('#lbn').textContent = (i + 1) + ' / ' + list.length};
  showDlg(`<div class="lb"><img id="lbimg" alt=""><button class="lbp" data-act="lbp" aria-label="Назад">${ic('back')}</button><button class="lbn" data-act="lbn" aria-label="Вперёд">${ic('arrow')}</button><span id="lbn"></span></div>`, 'lbd');
  go(i); dlg._lb = go; dlg._i = () => i;
}


/* ---------- admin ---------- */
let ADM = {key:sessionStorage.getItem('yl-admin') || '', tab:'agents', data:null, q:'', p:'yl', ph:'all', st:'all', uq:'', busy:false, err:''};
const fdt = v => {if (!v) return '—'; const d = new Date(v); return isNaN(d) ? esc(v) : pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes())};
async function adminLoad(){
  ADM.busy = true; ADM.err = ''; if (route().v === 'admin') render();
  const r = await api('admin', {admin:ADM.key});
  ADM.busy = false;
  if (r && r.ok) {ADM.data = r; applyStatus(r.units, r.prices || {}); sessionStorage.setItem('yl-admin', ADM.key)}
  else {ADM.err = r && r.error === 'admin' ? 'Неверный пароль администратора.' : errText(r); if (r && r.error === 'admin') {ADM.key = ''; sessionStorage.removeItem('yl-admin')}}
  if (route().v === 'admin') render();
}
function adminView(){
  const top = `<header class="adm-top"><div class="wrap">${brandHtml(true)}<b class="adm-title">Админка</b>${ADM.data ? `<nav>${[['agents', 'Агенты'], ['offers', 'Все КП'], ['units', 'Юниты и цены'], ['stats', 'Статистика']].map(([k, n]) => `<button aria-pressed="${ADM.tab === k}" data-act="atab" data-k="${k}">${n}</button>`).join('')}</nav><div class="adm-r">${langHtml('dk')}<button class="btn sm ghost-w" data-act="aload">Обновить</button><button class="btn sm ghost-w" data-act="aout">Выйти</button></div>` : `<div class="adm-r">${langHtml('dk')}<a class="btn sm ghost-w" href="#/">На сайт</a></div>`}</div></header>`;
  if (!D.api) return top + `<main class="wrap adm"><section class="card adm-login"><h3>Админка готовится</h3><p>Админка откроется, как только будет подключена база агентов.</p></section></main>`;
  if (!ADM.data) return top + `<main class="wrap adm"><form class="card adm-login" id="admf"><div class="eyebrow dk" data-notr>YeniLand · YeniLand</div><h3>Вход администратора</h3><label class="fl"><span>Пароль менеджера</span><span class="pw"><input name="key" type="password" autocomplete="current-password" value="${esc(ADM.key)}" required><button type="button" class="eyeb" data-act="eyepass" aria-label="Показать пароль">${ic('eye')}</button></span></label><div class="err">${esc(ADM.err)}</div><button class="btn gold wide"${ADM.busy ? ' disabled' : ''}>${ADM.busy ? 'Проверяю…' : 'Войти'}</button></form></main>`;
  const d = ADM.data, ag = d.agents || [], of = d.offers || [], wk = Date.now() - 7 * 864e5;
  const sold = UNITS.filter(u => u.st === 's').length, av = UNITS.filter(u => u.st === 'a').length;
  const kpi = `<div class="adm-k"><div><b>${ag.length}</b><span>агентов</span></div><div><b>${ag.filter(a => new Date(a.created) > wk).length}</b><span>новых за 7 дней</span></div><div><b>${of.length}</b><span>КП собрано</span></div><div><b>${av}</b><span>свободно · продано ${sold}</span></div></div>`;
  let body = '';
  const q = ADM.q.toLowerCase();
  if (ADM.tab === 'agents') {
    const list = ag.filter(a => !q || Object.values(a).join(' ').toLowerCase().includes(q)).sort((a, b) => String(b.created).localeCompare(String(a.created)));
    body = `<div class="adm-bar"><label class="srch">${ic('eye')}<input type="search" data-adm="q" placeholder="Поиск: имя, агентство, телефон, email" value="${esc(ADM.q)}"></label><button class="btn sm line" data-act="acsv">${ic('copy')} Скопировать таблицу</button></div>
    <div class="scroll"><table class="ut adm-t"><thead><tr><th>Агент</th><th>Агентство</th><th>Телефон</th><th>Email</th><th>Регистрация</th><th>Последний вход</th><th>КП</th><th></th></tr></thead><tbody>${list.map(a => {const ph = String(a.phone || '').replace(/\D/g, ''); return `<tr class="${a.blocked ? 'blk' : ''}"><td><b>${esc(a.fn + ' ' + a.ln)}</b>${a.role ? `<small>${esc(a.role)}</small>` : ''}${a.city ? `<small>${esc(a.city)}</small>` : ''}</td><td>${esc(a.agency)}</td><td class="nw"><a href="https://wa.me/${ph}" target="_blank" rel="noopener">${ic('wa')} ${esc(a.phone)}</a></td><td>${a.email ? `<a href="mailto:${esc(a.email)}">${esc(a.email)}</a>` : '—'}</td><td class="nw">${fdt(a.created)}</td><td class="nw">${fdt(a.lastLogin)}${a.logins ? `<small>${esc(a.logins)} ${plural(+a.logins, 'вход', 'входа', 'входов')}</small>` : ''}</td><td>${esc(a.offers || 0)}</td><td class="nw"><button class="mini" title="Сбросить пароль" data-act="areset" data-id="${esc(a.id)}">${ic('lock')}</button> <button class="mini${a.blocked ? ' on' : ''}" title="${a.blocked ? 'Разблокировать' : 'Заблокировать'}" data-act="ablock" data-id="${esc(a.id)}" data-b="${a.blocked ? 0 : 1}">${ic('x')}</button> <button class="mini" title="Удалить агента" data-act="adel" data-id="${esc(a.id)}">${ic('trash')}</button></td></tr>`}).join('') || '<tr><td colspan="8" class="muted">Пока никто не зарегистрировался.</td></tr>'}</tbody></table></div>`;
  } else if (ADM.tab === 'offers') {
    const list = of.filter(o => !q || Object.values(o).join(' ').toLowerCase().includes(q)).sort((a, b) => String(b.updated).localeCompare(String(a.updated)));
    body = `<div class="adm-bar"><label class="srch">${ic('eye')}<input type="search" data-adm="q" placeholder="Поиск: агент, юнит" value="${esc(ADM.q)}"></label><button class="btn sm line" data-act="ocsv">${ic('copy')} Скопировать таблицу</button></div>
    <div class="scroll"><table class="ut adm-t"><thead><tr><th>Обновлено</th><th>Агент</th><th>Юниты</th><th>Сумма</th><th>Оформление</th><th>Статус</th></tr></thead><tbody>${list.map(o => `<tr><td class="nw">${fdt(o.updated)}</td><td><b>${esc(o.agent)}</b><small>${esc(o.phone)}</small></td><td>${esc(o.units.split(', ').map(k => UK[k] ? VN(UK[k]) + ' · ' + typeOf(UK[k]).name : k).join('; '))}</td><td class="nw">${money(o.total)}</td><td>${o.brand === 'agent' ? 'без логотипа' : 'с логотипом YeniLand'}</td><td>${esc(o.status)}</td></tr>`).join('') || '<tr><td colspan="6" class="muted">КП пока нет.</td></tr>'}</tbody></table></div>`;
  } else if (ADM.tab === 'stats') {
        const hot = {}; of.forEach(o => String(o.units || '').split(', ').filter(Boolean).forEach(k => hot[k] = (hot[k] || 0) + 1));
    const top = Object.entries(hot).sort((a, b) => b[1] - a[1]).slice(0, 12);
    const agTop = [...ag].sort((a, b) => (+b.offers || 0) - (+a.offers || 0)).slice(0, 10);
    const kpOf = k => of.filter(o => String(o.units || '').split(', ').includes(k)).length;
    body = `<h3>Юниты</h3><div class="scroll"><table class="ut adm-t"><thead><tr><th>Юнит</th><th>Тип</th><th>Статус</th><th>Цена</th><th>В КП</th></tr></thead><tbody>${UNITS.map(u => `<tr class="st-${u.st}"><td><b>${esc(VN(u))}</b></td><td>${esc(typeOf(u).name)}</td><td>${VST[u.st]}</td><td class="nw">${u.price ? money(u.price) : 'по запросу'}</td><td><b>${kpOf(u.key)}</b></td></tr>`).join('')}</tbody></table></div>
    <div class="pcols"><div><h3>Чаще всего в КП</h3><table class="ut adm-t sm"><tbody>${top.map(([k, n]) => `<tr><td>${UK[k] ? esc(VN(UK[k]) + ' · ' + typeOf(UK[k]).name) : esc(k)}</td><td>${UK[k] ? VST[UK[k].st] : ''}</td><td><b>${n}</b></td></tr>`).join('') || '<tr><td class="muted">КП пока нет.</td></tr>'}</tbody></table></div>
    <div><h3>Самые активные агенты</h3><table class="ut adm-t sm"><tbody>${agTop.map(a => `<tr><td><b>${esc(a.fn + ' ' + a.ln)}</b><small>${esc(a.agency)}</small></td><td>${esc(a.phone)}</td><td><b>${esc(a.offers || 0)}</b> КП</td></tr>`).join('') || '<tr><td class="muted">Агентов пока нет.</td></tr>'}</tbody></table></div></div>`;
  } else {
    const p = PJ.yl, list = UNITS.filter(u => u.pid === p.id && (ADM.st === 'all' || u.st === ADM.st));
    const changed = UNITS.filter(u => STATUS[u.key] && STATUS[u.key] !== u.st0).length, priced = UNITS.filter(u => u.price).length;
    body = `<div class="adm-v"><div class="adm-vp">${spMap(p, {})}${spLegend()}</div><div class="adm-vh"><h3>Статусы и цены юнитов</h3><p>Статус и цена сразу меняются у всех агентов: на генплане, в карточках юнитов и в КП. Пустая цена — «по запросу».</p><p class="muted">Изменено вручную: ${changed}. С ценой: ${priced} из ${UNITS.length}.</p>
    <label class="sel"><span>Показать</span><select data-adm="st">${[['all', 'Все'], ['a', 'Свободен'], ['r', 'Резерв'], ['s', 'Продан']].map(([v, n]) => `<option value="${v}"${ADM.st === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div></div>
    <div class="scroll"><table class="ut adm-t"><thead><tr><th>Юнит</th><th>Тип</th><th>Жилая · всего</th><th>Цена, £</th><th>Статус на сайте</th></tr></thead><tbody>${list.map(u => `<tr class="st-${u.st}"><td><b>${esc(VN(u))}</b></td><td>${esc(typeOf(u).name)}<small>${esc(u.rooms)}</small></td><td class="nw">${esc([m2(area(u)), m2(u.total)].join(' · '))}</td><td><form class="aprice" data-key="${u.key}"><input type="number" min="0" step="1000" name="price" value="${u.price || ''}" placeholder="по запросу" aria-label="Цена ${esc(VN(u))}"><button class="btn sm line">Сохранить</button></form></td><td><div class="stbtns">${['a', 'r', 's'].map(k => `<button class="stb2 st-${k}" aria-pressed="${u.st === k}" data-act="ast" data-key="${u.key}" data-v="${k}">${VST[k]}</button>`).join('')}</div>${STATUS[u.key] && STATUS[u.key] !== u.st0 ? '<small>изменено вручную</small>' : ''}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">Нет юнитов по фильтру.</td></tr>'}</tbody></table></div>`;
  }
  return top + `<main class="wrap adm">${kpi}<section class="card">${body}</section></main>`;
}
function offersCsv(){
  const of = (ADM.data && ADM.data.offers) || [];
  return [['Дата', 'Агент', 'Телефон', 'Юниты', 'Сумма', 'Оформление', 'Статус'].join('\t'), ...of.map(o => [fdt(o.updated), o.agent, o.phone, String(o.units || '').split(', ').map(k => UK[k] ? VN(UK[k]) + ' ' + typeOf(UK[k]).name : k).join('; '), Math.round(o.total || 0), o.brand === 'agent' ? 'без логотипа' : 'с логотипом', o.status].join('\t'))].join('\n');
}
function agentsCsv(){
  const ag = (ADM.data && ADM.data.agents) || [];
  return [['Имя', 'Фамилия', 'Агентство', 'Город', 'Телефон', 'Email', 'Регистрация', 'Последний вход', 'КП'].join('\t'), ...ag.map(a => [a.fn, a.ln, a.agency, a.city, a.phone, a.email, fdt(a.created), fdt(a.lastLogin), a.offers || 0].join('\t'))].join('\n');
}
async function adminAct(a, t){
  if (a === 'atab') {ADM.tab = t.dataset.k; ADM.q = ''; render(); return}
  if (a === 'aproj') {ADM.p = t.dataset.p; ADM.ph = 'all'; ADM.uq = ''; render(); return}
  if (a === 'ast') {const k = t.dataset.key, v = t.dataset.v; if (UK[k].st === v) return; $$('[data-key="' + k + '"]').forEach(b => b.disabled = true); const r = await api('setStatus', {admin:ADM.key, key:k, status:v}); if (r && r.ok) {applyStatus(r.units, r.prices); toast(VN(UK[k]) + ': ' + VST[v])} else toast(errText(r)); render(); return}
  if (a === 'ocsv') {try {await navigator.clipboard.writeText(offersCsv()); toast('Таблица КП скопирована')} catch (e) {toast('Не удалось скопировать')} return}
  if (a === 'aload') {adminLoad(); return}
  if (a === 'aout') {ADM = {...ADM, key:'', data:null}; sessionStorage.removeItem('yl-admin'); render(); return}
  if (a === 'acsv') {try {await navigator.clipboard.writeText(agentsCsv()); toast('Таблица скопирована — вставьте в Excel или Google Таблицу')} catch (e) {toast('Не удалось скопировать')} return}
  const ag = ((ADM.data && ADM.data.agents) || []).find(x => x.id === t.dataset.id);
  if (a === 'areset' && ag) {showDlg(`<form class="wad" id="resetf" data-id="${esc(ag.id)}"><h3>Новый пароль</h3><p><b data-notr>${esc(ag.fn + ' ' + ag.ln)}, ${esc(ag.phone)}</b><br>Сообщите агенту новый пароль — он сможет поменять данные в профиле.</p><label class="fl"><span>Новый пароль (минимум 6 символов)</span><input name="np" minlength="6" required value="${Math.random().toString(36).slice(2, 10)}"></label><div class="err" id="reseterr"></div><div class="wad-a"><button class="btn gold">Сохранить пароль</button></div></form>`); return}
  if (a === 'ablock' && ag) {const r = await api('block', {admin:ADM.key, id:ag.id, blocked:t.dataset.b === '1'}); toast(r && r.ok ? (t.dataset.b === '1' ? 'Агент заблокирован' : 'Агент разблокирован') : errText(r)); adminLoad(); return}
  if (a === 'adel' && ag) {if (!t.classList.contains('sure')) {t.classList.add('sure'); toast('Нажмите ещё раз, чтобы удалить агента: ' + (ag.fn + ' ' + (ag.ln || '')).trim()); setTimeout(() => t.classList.remove('sure'), 3000); return} const r = await api('deleteAgent', {admin:ADM.key, id:ag.id}); toast(r && r.ok ? 'Агент удалён' : errText(r)); adminLoad(); return}
}

/* ---------- router ---------- */
function route(){
  const h = location.hash.replace(/^#\/?/, '');
  const [v, a, b] = h.split('/').map(decodeURIComponent);
  return {v:v || '', a, b};
}
function render(){
  const r = route(), app = $('#app');
  if (r.v === 'admin') {dlgClose(); document.title = 'Админка · YeniLand'; if (D.api && ADM.key && !ADM.data && !ADM.busy && !ADM.err) {adminLoad(); return} app.innerHTML = adminView(); return}
  document.title = 'YeniLand · портал агента';
  if (r.v === 'login' || r.v === 'register') {
    if (ME) {location.hash = '#/units'; return}
    app.innerHTML = landing(); showDlg(authHtml(r.v === 'register' ? 'reg' : 'login'), 'authd'); bindNav(); return;
  }
  if (!ME || !r.v) {dlgClose(); app.innerHTML = landing(); bindNav(); if (r.v && !ME) {PENDING = location.hash; showDlg(authHtml('login'), 'authd')} return}
  dlgClose();
  let body = '';
  const view = r.v === 'u' ? 'units' : r.v === 'p' ? 'projects' : r.v;
  if (r.v === 'units') body = unitsView();
  else if (r.v === 'u') body = unitView(r.a, r.b);
  else if (r.v === 'projects') body = projectsView();
  else if (r.v === 'p') body = projectView(r.a);
  else if (r.v === 'offer') body = offerView();
  else if (r.v === 'offers') body = offersView();
  else if (r.v === 'docs') body = docsView();
  else if (r.v === 'me') body = meView();
  else {location.hash = '#/units'; return}
  app.innerHTML = shell(view, `<div class="view v-${r.v}">${body}</div>`);
  if (r.v !== 'u') CALC = null;
  window.scrollTo(0, 0);
  if (GOCALC) {GOCALC = false; const c = $('#calc'); if (c) setTimeout(() => c.scrollIntoView({block:'start'}), 30)}
}
function bindNav(){const n = $('#nav'); if (!n) return; const f = () => n.classList.toggle('solid', scrollY > 40); f(); window.onscroll = f}
window.addEventListener('hashchange', render);

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-act],[data-f] button,[data-ex] button'); if (!t) return;
  if (t.closest('[data-ex="first"]') && t.dataset.v) {OFFER.tfirst = t.dataset.v === '1'; saveDraft(); const y = window.scrollY; render(); window.scrollTo(0, y); return}
  if (t.closest('[data-f]') && !t.dataset.act) {const f = t.closest('[data-f]').dataset.f; F[f] = t.dataset.v; if (f === 'p') {F.ph = 'all'; F.t = 'all'} SHOWN = 48; store.set('yl-filter', F); rerenderUnits(); return}
  const a = t.dataset.act;
  if (/^a(tab|proj|load|out|csv|reset|block|del|st)$/.test(a) || a === 'ocsv') return adminAct(a, t);
  if (a === 'lang') return setLang(t.dataset.l);
  if (a === 'kplang') {OFFER.lang = t.dataset.l; saveDraft(); const y = window.scrollY; render(); window.scrollTo(0, y); return}
  if (a === 'login') {location.hash = '#/login'; return}
  if (a === 'reg') {location.hash = '#/register'; return}
  if (a === 'dclose') {dlgClose(); if (/^#\/(login|register)/.test(location.hash)) location.hash = '#/'; return}
  if (a === 'logout') return logout();
  if (a === 'menu') {$('#side').classList.toggle('open'); return}
  if (a === 'add') {const k = t.dataset.key; if (inOffer(k)) removeFromOffer(k); else addToOffer(k); const was = window.scrollY; render(); window.scrollTo(0, was); return}
  if (a === 'addcalc') {const k = t.dataset.key; if (inOffer(k)) {const it = OFFER.items.find(i => i.key === k); it.price = CALC.price; it.unf = CALC.unf; it.plan = {...CALC.plan}; saveDraft(); toast('План обновлён в КП')} else {addToOffer(k, CALC.plan); const it = OFFER.items.find(i => i.key === k); it.price = CALC.price; it.unf = CALC.unf; saveDraft()} refreshCalc(); return}
  if (a === 'preset') {const id = t.dataset.id, keep = {disc:CALC.plan.disc, start:CALC.plan.start}; CALC.plan = {...defPlan(id, UK[CALC.key].pid), ...keep}; refreshCalc(); return}
  if (a === 'more') {SHOWN += 48; const g = $('#ugrid'); if (g) g.innerHTML = gridHtml(filtered()); return}
  if (a === 'freset') {F = {p:'all', ph:'all', r:'all', t:'all', st:'a', max:0, q:'', sort:F.sort, view:F.view}; SPB.bv = ''; store.set('yl-filter', F); SHOWN = 48; rerenderUnits(); return}
  if (a === 'rm') {removeFromOffer(t.dataset.key); render(); return}
  if (a === 'spb') {const pid = t.dataset.p, b = t.dataset.b; SPB[pid] = SPB[pid] === b ? '' : b; const box = t.closest('.splan'); if (!box) {rerender(); return} const tmp = document.createElement('div'); tmp.innerHTML = splanHtml(PJ[pid], box.classList.contains('pub')); box.replaceWith(tmp.firstElementChild); if (SPB[pid] && innerWidth < 900) {const c = $('.splan[data-sp="' + pid + '"] .sp-side'); if (c) c.scrollIntoView({behavior:'smooth', block:'nearest'})} return}
  if (a === 'spfull') {spFull(t.dataset.p, t.dataset.b); return}
  if (a === 'spzb') {const v = $('#spzv'); if (v && v._drag && Date.now() - v._drag < 300) return; const pid = t.dataset.p, p = PJ[pid]; SPB[pid] = t.dataset.b; $$('#spzin [data-v]').forEach(x => x.classList.toggle('on', x.dataset.v === t.dataset.b)); $('#spzi').innerHTML = spzInfo(p); const box = $('.splan[data-sp="' + pid + '"]'); if (box) {const tmp = document.createElement('div'); tmp.innerHTML = splanHtml(p, box.classList.contains('pub')); box.replaceWith(tmp.firstElementChild)} return}
  if (a === 'spzoom') {const z = +t.dataset.z; if (!z) {SPZ.s = 1; spzApply()} else spzZoom(z > 0 ? 1.5 : 1 / 1.5); return}
  if (a === 'tocalc') {GOCALC = true; return}
  if (a === 'lb') {lightbox(t.dataset.list.split(','), +t.dataset.i); return}
  if (a === 'lbp') {dlg._lb(dlg._i() - 1); return}
  if (a === 'lbn') {dlg._lb(dlg._i() + 1); return}
  if (a === 'pdf') return doPdf();
  if (a === 'wa') return doWa();
  if (a === 'preview') return preview();
  if (a === 'savekp') {if (storeOffer()) toast('Сохранено в «Мои КП»'); return}
  if (a === 'newkp') {if (OFFER.items.length) storeOffer(); OFFER = blankOffer(); saveDraft(); render(); toast('Начато новое КП'); return}
  if (a === 'open' || a === 'dup') {const o = OFFERS.find(x => x.id === t.dataset.id); if (!o) return; OFFER = JSON.parse(JSON.stringify(o)); if (a === 'dup') {OFFER.id = uid('KP'); OFFER.title = (o.title || offerName(o)) + ' (копия)'; OFFER.status = 'draft'; OFFER.created = today()} saveDraft(); location.hash = '#/offer'; return}
  if (a === 'sharewa') {if (!(await shareWa())) {await download(WAFILE); toast('Не удалось открыть «Поделиться» — PDF скачан, прикрепите его в WhatsApp')} return}
  if (a === 'eyepass') {const i = t.parentElement.querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; return}
  if (a === 'copywa') {try {await navigator.clipboard.writeText(waText()); toast('Текст скопирован')} catch (x) {toast('Не удалось скопировать — выделите текст вручную')} return}
  if (a === 'del') {if (t.classList.contains('sure')) api('deleteOffer', {id:t.dataset.id, phone:ME.phone, token:ME.token}); if (!t.classList.contains('sure')) {t.classList.add('sure'); t.title = window.CCI18N ? CCI18N.tr('Нажмите ещё раз, чтобы удалить') : 'Нажмите ещё раз, чтобы удалить'; toast('Нажмите ещё раз, чтобы удалить КП'); setTimeout(() => t.classList.remove('sure'), 3000); return} OFFERS = OFFERS.filter(x => x.id !== t.dataset.id); saveOffers(); render(); return}
  if (a === 'flt') {F = {...F, p:t.dataset.p, ph:t.dataset.ph || 'all', t:t.dataset.t || 'all', r:'all', st:'a', max:0, q:''}; SHOWN = 48; store.set('yl-filter', F); if (location.hash === '#/units') {render(); window.scrollTo(0, 0)} return}
  if (a === 'rmlogo') {saveProfile({logo:''}); render(); return}
});
function setLang(L){if (L === I18.lang) return; const y = window.scrollY, reopen = dlg.open && /^#\/(login|register)/.test(location.hash); I18.set(L); if (!OFFER.items.length) {OFFER.lang = L; saveDraft()} if (dlg.open && !reopen) dlgClose(); render(); I18.watch(); window.scrollTo(0, y)}
function rerenderUnits(){const v = $('.v-units'); if (!v) return; v.innerHTML = unitsView(); const s = $('[data-f="q"]'); if (s && document.activeElement !== s && F.q) {}}
document.addEventListener('input', e => {
  if (e.target.dataset.c) return calcInput(e);
  if (e.target.dataset.adm === 'uq') {ADM.uq = e.target.value; const pos = e.target.selectionStart; render(); const i = $('[data-adm=uq]'); i.focus(); i.setSelectionRange(pos, pos); return}
  if (e.target.dataset.adm === 'q') {ADM.q = e.target.value; const pos = e.target.selectionStart; render(); const i = $('[data-adm=q]'); i.focus(); i.setSelectionRange(pos, pos); return}
  if (e.target.dataset.f === 'q') {F.q = e.target.value; SHOWN = 48; store.set('yl-filter', F); const g = $('#ugrid'); const us = filtered(); g.innerHTML = gridHtml(us); $('.cnt').textContent = us.length + ' ' + plural(us.length, 'юнит', 'юнита', 'юнитов'); return}
  if (e.target.dataset.o) {OFFER[e.target.dataset.o] = e.target.value; saveDraft()}
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.c) return calcInput(e);
  if (el.hasAttribute('data-lang')) return setLang(el.value);
  if (el.tagName === 'SELECT' && el.dataset.f) {F[el.dataset.f] = el.dataset.f === 'max' ? +el.value : el.value; SHOWN = 48; store.set('yl-filter', F); rerenderUnits(); return}
  if (el.dataset.adm === 'ph' || el.dataset.adm === 'st') {ADM[el.dataset.adm] = el.value; render(); return}
  if (el.dataset.akey) {const k = el.dataset.akey, v = el.value; el.disabled = true; api('setStatus', {admin:ADM.key, key:k, status:v}).then(r => {if (r && r.ok) {applyStatus(r.units); toast(uname(UK[k]) + ': ' + ST[v])} else toast(errText(r)); render()}); return}
  if (el.name === 'brand') {OFFER.brand = el.value; saveDraft(); render(); return}
  if (el.dataset.ex === 'lawyer') {OFFER.lawyer = el.value === '' ? '' : Math.max(0, num(el.value)); saveDraft(); const y = window.scrollY; render(); window.scrollTo(0, y); return}
  if (el.dataset.show) {OFFER.show[el.dataset.show] = el.checked; saveDraft(); return}
  if (el.id === 'logof' && el.files[0]) {
    const f = el.files[0]; const r = new FileReader();
    r.onload = () => {const i = new Image(); i.onload = () => {let px = 420, d = ''; for (; px >= 120; px -= 60) {const c = document.createElement('canvas'), s = Math.min(1, px / Math.max(i.width, i.height)); c.width = Math.round(i.width * s); c.height = Math.round(i.height * s); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); d = c.toDataURL('image/png'); if (d.length > 46000) d = c.toDataURL('image/webp', .9); if (d.length < 46000) break} saveProfile({logo:d}); render(); toast('Логотип сохранён')}; i.src = r.result};
    r.readAsDataURL(f);
  }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'authf') return submitAuth(e.target);
  if (e.target.id === 'admf') {ADM.key = new FormData(e.target).get('key'); adminLoad(); return}
  if (e.target.id === 'resetf') {const f = e.target, np = new FormData(f).get('np'), ag = ADM.data.agents.find(x => x.id === f.dataset.id); if (String(np).length < 6) {$('#reseterr').textContent = 'Минимум 6 символов.'; return} (async () => {const r = await api('resetPassword', {admin:ADM.key, id:ag.id, hash:await sha(phoneKey(ag.phone) + ':' + np)}); if (r && r.ok) {dlgClose(); toast('Пароль изменён: ' + np, 8000)} else $('#reseterr').textContent = errText(r)})(); return}
  if (e.target.classList.contains('aprice')) {const f = e.target, k = f.dataset.key, v = Math.max(0, Math.round(num(new FormData(f).get('price')))), b = $('button', f); b.disabled = true; b.textContent = 'Сохраняю…'; (async () => {const r = await api('setPrice', {admin:ADM.key, key:k, price:v}); if (r && r.ok) {applyStatus(r.units, r.prices || {}); toast(VN(UK[k]) + ': ' + (v ? money(v) : UK[k].pr0 ? 'цена по прайс-листу ' + money(UK[k].pr0) : 'цена по запросу'))} else toast(errText(r)); render()})(); return}
  if (e.target.id === 'proff') {const fd = Object.fromEntries(new FormData(e.target)); saveProfile(fd); toast('Профиль сохранён'); render()}
});
dlg.addEventListener('click', e => {if (e.target === dlg) {dlgClose(); if (/^#\/(login|register)/.test(location.hash)) location.hash = '#/'}});
dlg.addEventListener('close', () => {if (/^#\/(login|register)/.test(location.hash) && !ME) history.replaceState(null, '', '#/')});
document.addEventListener('keydown', e => {if (dlg.open && dlg._lb && dlg.classList.contains('lbd')) {if (e.key === 'ArrowLeft') dlg._lb(dlg._i() - 1); if (e.key === 'ArrowRight') dlg._lb(dlg._i() + 1)}});
document.addEventListener('keydown', e => {const t = e.target; if ((e.key === 'Enter' || e.key === ' ') && t.matches && t.matches('[role=button][data-act]')) {e.preventDefault(); t.click()}});

applyStatus(STATUS, PRICES);
if (ME) loadMine(); else OFFER = blankOffer();
FX.init({offer:() => OFFER, save:saveDraft, render(){const y = window.scrollY; render(); window.scrollTo(0, y)}, tr:x => I18.tr(x), lang:() => I18.lang, kpLang, toast});
render();
I18.watch();
syncServer();
window.CCAPP = {schedule, defPlan, UNITS, UK};
})();
