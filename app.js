/* Somi — приложение. Всё хранится на телефоне (localStorage). */
(function () {
  'use strict';
  const D = window.D;
  /* ---------- языки ---------- */
  const I = window.I18N || { code: 'ru', voice: 'ru-RU', ui: {}, data: null };
  if (Array.isArray(I.ui)) { const o = {}; (window.I18N_KEYS || []).forEach((k, i) => { if (I.ui[i] != null && I.ui[i] !== '') o[k] = I.ui[i]; }); I.ui = o; }
  if (I.data) { const L = I.data, arr = (o, f) => { const r = {}; Object.entries(o || {}).forEach(([k, v]) => { r[k] = Array.isArray(v) ? f(v) : v; }); return r; };
    L.mu = arr(L.mu, v => ({ n: v[0], g: v[1], f: v[2], a: v[3], m: v[4] })); L.ex = arr(L.ex, v => ({ n: v[0], st: v[1], c: v[2], mk: v[3], why: v[4] }));
    L.r = arr(L.r, v => ({ n: v[0], st: v[1] })); L.lessons = arr(L.lessons, v => ({ n: v[0], b: v[1] })); L.breath = arr(L.breath, v => { const o = { n: v[0], d: v[1] }; if (v[2]) o.how = v[2]; if (v[3]) o.cue = v[3]; return o; }); }
  const LANG = I;
  function T(str, ...vals) {
    if (Array.isArray(str) && str.raw) { const key = str.reduce((a, x, i) => a + (i ? '{' + (i - 1) + '}' : '') + x, ''); const tr = I.ui[key] != null ? I.ui[key] : key; return tr.replace(/\{(\d+)\}/g, (_, n) => (vals[+n] == null ? '' : vals[+n])); }
    return I.ui[str] != null ? I.ui[str] : str;
  }
  if (I.data) {
    const L = I.data;
    Object.entries(L.mu || {}).forEach(([k, v]) => Object.assign(D.MU[k], v));
    Object.entries(L.ex || {}).forEach(([k, v]) => { if (D.EX[k]) Object.assign(D.EX[k], v); });
    (L.f || []).forEach((n, i) => { if (D.F[i] && n) D.F[i][0] = n; });
    Object.entries(L.r || {}).forEach(([k, v]) => { const r = D.R.find(x => x.id === k); if (r) Object.assign(r, v); });
    if (L.basics) L.basics.forEach((b, i) => { if (D.BASICS[i]) D.BASICS[i] = b; });
    Object.entries(L.lessons || {}).forEach(([k, v]) => { const l = D.LESSONS.find(x => x.id === k); if (l) Object.assign(l, v); });
    Object.entries(L.breath || {}).forEach(([k, v]) => { const b = D.BREATH.find(x => x.id === k); if (b) Object.assign(b, v); });
    if (L.philo) D.PHILO = L.philo;
    if (L.thoughts) D.THOUGHTS = L.thoughts;
    Object.entries(L.badges || {}).forEach(([k, v]) => { if (D.BADGES[k]) { D.BADGES[k] = [D.BADGES[k][0], v[0], v[1]]; } });
    Object.entries(L.inv || {}).forEach(([k, v]) => { const it = D.INV.find(x => x[0] === k); if (it) it[1] = v; });
  }
  document.documentElement.lang = I.code;
  const $ = s => document.querySelector(s);
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const dk = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const pd = s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c); };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const MON = [T('янв'), T('фев'), T('мар'), T('апр'), T('мая'), T('июн'), T('июл'), T('авг'), T('сен'), T('окт'), T('ноя'), T('дек')];
  const WD = [T('Воскресенье'), T('Понедельник'), T('Вторник'), T('Среда'), T('Четверг'), T('Пятница'), T('Суббота')];
  const WDS = [T('вс'), T('пн'), T('вт'), T('ср'), T('чт'), T('пт'), T('сб')];
  const fd = d => `${d.getDate()} ${MON[d.getMonth()]}`;
  const R1 = v => Math.round(v * 10) / 10;
  const rnd = Math.round;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mmss = s => { s = Math.max(0, Math.ceil(s)); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); };
  const P = '#ff4b2b', SC = '#ffa48f';
  const PR = new Intl.PluralRules(LANG.code); const pl = (n, a, b, c) => { const k = PR.select(Math.abs(n)); return k === 'one' ? a : k === 'few' ? b : c; };
  const num = v => parseFloat(String(v == null ? '' : v).replace(',', '.').replace(/\s/g, ''));
  function toast(m) { let t = document.getElementById('toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = m; t.className = 'show'; clearTimeout(toast.h); toast.h = setTimeout(() => { t.className = ''; }, 4000); }
  /* проверка цели на здравый смысл: err — нельзя продолжить, warn — можно, но предупреждаем */
  function goalCheck(goal, w, h, tg) {
    const m2 = (h / 100) ** 2, bw = w / m2, bt = tg / m2, minT = Math.ceil(18.5 * m2), r = {};
    if (goal === 'bulk' && tg <= w) { const fx = Math.min(Math.round(w * 1.08), Math.floor(30 * m2)); return { err: `${T`Цель «Набрать массу», а желаемый вес ${tg} кг ${tg === w ? T('равен текущему') : T('меньше текущего')} (${w} кг). Набор — это когда вес растёт.`}`, fix: [['goal', 'cut', T('Мне нужно похудеть')], ...(fx > w ? [['target', fx, `${T`Поставить цель ${fx} кг`}`]] : [])] }; }
    if (goal === 'cut' && tg >= w) { const fx = Math.max(Math.round(w * .92), minT); return { err: `${T`Цель «Похудеть», а желаемый вес ${tg} кг ${tg === w ? T('равен текущему') : T('больше текущего')} (${w} кг).`}`, fix: [['goal', 'bulk', T('Мне нужно набрать массу')], ...(fx < w ? [['target', fx, `${T`Поставить цель ${fx} кг`}`]] : [['goal', 'keep', T('Просто подтянуться')]])] }; }
    if (goal !== 'keep' && bt < 18.5) return { err: `${T`${tg} кг при росте ${h} см — это недостаток веса (ИМТ ${R1(bt)}). Такую цель не поставлю: это вредно для здоровья. Минимум — ${minT} кг.`}`, fix: [['target', minT, `${T`Поставить ${minT} кг`}`]] };
    if (goal === 'cut' && bw < 20) return { warn: `${T`Ты уже стройный (ИМТ ${R1(bw)}). Сушка дальше может забирать мышцы — советуем цель «Подтянуться».`}`, fix: [['goal', 'keep', T('Выбрать «Подтянуться»')]] };
    if (goal === 'bulk' && bw >= 28) return { warn: `${T`При текущем весе (ИМТ ${R1(bw)}) набор добавит в основном жир. Лучше сначала «Похудеть» или «Подтянуться» — мышцы будут расти и так.`}`, fix: [['goal', 'cut', T('Выбрать «Похудеть»')], ['goal', 'keep', T('Выбрать «Подтянуться»')]] };
    if (goal === 'bulk' && bt > 30) return { warn: `${T`Цель ${tg} кг — это ИМТ ${R1(bt)}. Столько сухих мышц набрать почти невозможно, лишнее будет жиром.`}`, fix: [['target', Math.floor(28 * m2), `${T`Поставить ${Math.floor(28 * m2)} кг`}`]] };
    if (goal === 'bulk' && tg - w > 20) return { warn: `${T`+${R1(tg - w)} кг — это несколько лет работы. Разобью на этапы, но будь готов к долгой дистанции.`}` };
    return r;
  }
  function chkHtml(c, act) { if (!c.err && !c.warn) return ''; return `<div class="card ${c.err ? 'warnbox' : ''}" style="${c.err ? 'border-color:var(--acc)' : ''}"><b>${c.err ? T('Цель противоречит сама себе') : T('Обрати внимание')}</b><p class="small" style="margin:6px 0 ${c.fix ? 10 : 0}px">${esc(c.err || c.warn)}</p>${c.fix ? `<div class="gap">${c.fix.map(([k, v, t]) => `<button class="chip on" data-act="${act}" data-k="${k}" data-v="${v}">${esc(t)}</button>`).join('')}</div>` : ''}</div>`; }

  /* ---------- хранение ---------- */
  const KEY = 'somi1';
  const blank = () => ({ v: 2, prof: null, lv: { legs: 0, hinge: 0, push: 0, pull: 0, core: 0, arms: 0, cardio: 0 }, tsec: {}, hist: [], wt: [], meas: [], food: {}, water: {}, custom: [], shop: [], lessons: [], breath: [], set: { voice: true }, tdee: null, chStart: null });
  function load() { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && v.v === 2) return Object.assign(blank(), v); } catch (e) { } return blank(); }
  let S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  const ui = { fd: dk(), q: '', sel: null, meal: 'Завтрак', rf: 'all', bseg: 'map', mus: 'quads', exf: 'legs', ob: null, obStep: 0, resetAsk: false, msg: '' };

  /* ---------- звук и голос ---------- */
  let ac = null;
  function beep(f = 880, d = .12) { if (S.set.vmode === 'mute') return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(.25, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d); o.start(); o.stop(ac.currentTime + d); } catch (e) { } }
  const vmode = () => S.set.vmode === 'mute' ? 'mute' : 'beep';
  function voices() { try { const all = speechSynthesis.getVoices(), lc = LANG.voice.slice(0, 2); return all.filter(v => (v.lang || '').toLowerCase().startsWith(lc)); } catch (e) { return []; } }
  function bestVoice() { const vs = voices(); if (!vs.length) return null; const pick = vs.find(v => v.voiceURI === S.set.voiceURI); if (pick) return pick; const score = v => (/premium|enhanced|natural|neural|google|siri/i.test(v.name) ? 2 : 0) + (v.localService ? 0 : 1); return vs.slice().sort((a, b) => score(b) - score(a))[0]; }
  function say(t, force) { return; try { const u = new SpeechSynthesisUtterance(t); u.lang = LANG.voice; const v = bestVoice(); if (v) u.voice = v; u.rate = 1; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { } }
  try { speechSynthesis.onvoiceschanged = () => { if (route() === 'settings') render(); }; } catch (e) { }

  /* ---------- рисунки упражнений ---------- */
  const LEN = { t: 58, th: 50, sh: 48, ft: 20, ua: 30, fa: 30 };
  const dir = a => [Math.cos(a * Math.PI / 180), -Math.sin(a * Math.PI / 180)];
  const add = (p, a, l) => { const d = dir(a); return [p[0] + d[0] * l, p[1] + d[1] * l]; };
  function pose(sp) {
    const o = { hip: [0, 0] };
    o.sh = add(o.hip, sp.t, LEN.t); o.head = add(o.sh, sp.t, 24);
    o.knee = add(o.hip, sp.th, LEN.th); o.ankle = add(o.knee, sp.sh, LEN.sh); o.toe = add(o.ankle, sp.ft, LEN.ft);
    o.elb = add(o.sh, sp.ua, LEN.ua); o.hand = add(o.elb, sp.fa, LEN.fa);
    if (sp.th2 != null) { o.knee2 = add(o.hip, sp.th2, LEN.th); o.ankle2 = add(o.knee2, sp.sh2, LEN.sh); o.toe2 = add(o.ankle2, sp.ft2, LEN.ft); }
    const R = { hip: 15, sh: 15, head: 13, knee: 11, ankle: 8, toe: 4, elb: 8, hand: 6, knee2: 11, ankle2: 8, toe2: 4 };
    let dy, xs = Object.values(o).map(p => p[0]);
    if (sp.bar) dy = 40 - o.hand[1];
    else dy = 200 - Math.max(...Object.keys(o).map(k => o[k][1] + (R[k] || 0)));
    const dx = 130 - (Math.min(...xs) + Math.max(...xs)) / 2;
    Object.keys(o).forEach(k => { o[k] = [o[k][0] + dx, o[k][1] + dy]; });
    return o;
  }
  const L = (a, b, w, c, op) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${op ? ` opacity="${op}"` : ''}/>`;
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  function frame(sp, e) {
    const p = pose(sp), N = 'var(--fig)';
    const col = {};
    (e.s || []).forEach(m => { col[m] = SC; }); (e.p || []).forEach(m => { col[m] = P; }); col.abs = col.abs || col.tva || col.diaphragm || col.pelvic; col.lowerback = col.lowerback || col.deepback; col.glutes = col.glutes || col.gmed; col.chest = col.chest || col.serratus; col.quads = col.quads || col.adductors || col.hipflex;
    const thigh = col.quads || col.hamstrings || N, upper = col.triceps || col.biceps || N, fore = col.forearms || N, shin = col.calves || N;
    const dv = [p.sh[0] - p.hip[0], p.sh[1] - p.hip[1]], len = Math.hypot(dv[0], dv[1]) || 1, n = [-dv[1] / len, dv[0] / len];
    const off = (pt, k) => [pt[0] + n[0] * k, pt[1] + n[1] * k];
    let o = `<line x1="0" y1="204" x2="260" y2="204" stroke="var(--line)" stroke-width="2"/>`;
    if (sp.wall) { const wx = Math.min(p.hip[0], p.sh[0]) - 19; o += L([wx, 20], [wx, 204], 4, 'var(--line)'); }
    if (sp.bar) o += L([p.hand[0] - 70, p.hand[1] - 3], [p.hand[0] + 70, p.hand[1] - 3], 5, 'var(--mute)');
    if (sp.chair) { const cy = p.hand[1] + 7, cx = p.hand[0]; o += `<rect x="${(cx - 40).toFixed(1)}" y="${cy.toFixed(1)}" width="46" height="6" rx="2" fill="var(--mute)"/>` + L([cx - 36, cy], [cx - 36, 204], 4, 'var(--mute)') + L([cx + 2, cy], [cx + 2, 204], 4, 'var(--mute)'); }
    const arm = L(p.sh, p.elb, 15, upper) + L(p.elb, p.hand, 11, fore);
    if (p.knee2) o += L(p.hip, p.knee2, 20, thigh, .55) + L(p.knee2, p.ankle2, 15, shin, .55) + L(p.ankle2, p.toe2, 7, N, .55);
    const back = sp.t > 150 && sp.t < 210;
    if (back) o += arm;
    o += L(p.hip, p.knee, 21, thigh) + L(p.knee, p.ankle, 15, shin) + L(p.ankle, p.toe, 7, N) + L(p.sh, p.hip, 29, N);
    if (col.glutes) { const g = off(p.hip, -9); o += `<circle cx="${g[0].toFixed(1)}" cy="${g[1].toFixed(1)}" r="12" fill="${col.glutes}"/>`; }
    if (col.chest) { const c = off(lerp(p.sh, p.hip, .22), 8); const ang = Math.atan2(dv[1], dv[0]) * 180 / Math.PI; o += `<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="9" ry="16" transform="rotate(${ang.toFixed(0)} ${c[0].toFixed(1)} ${c[1].toFixed(1)})" fill="${col.chest}"/>`; }
    if (col.lats || col.traps) { const c = off(lerp(p.sh, p.hip, .3), -8); const ang = Math.atan2(dv[1], dv[0]) * 180 / Math.PI; o += `<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="8" ry="16" transform="rotate(${ang.toFixed(0)} ${c[0].toFixed(1)} ${c[1].toFixed(1)})" fill="${col.lats || col.traps}"/>`; }
    if (col.abs || col.obliques) o += L(off(lerp(p.sh, p.hip, .45), 8), off(lerp(p.sh, p.hip, .85), 8), 10, col.abs || col.obliques);
    if (col.lowerback) o += L(off(lerp(p.sh, p.hip, .62), -8), off(lerp(p.sh, p.hip, .95), -8), 10, col.lowerback);
    o += L(p.sh, p.head, 9, N) + `<circle cx="${p.head[0].toFixed(1)}" cy="${p.head[1].toFixed(1)}" r="13" fill="${N}"/>`;
    if (!back) o += arm;
    if (col.delts) o += `<circle cx="${p.sh[0].toFixed(1)}" cy="${p.sh[1].toFixed(1)}" r="9" fill="${col.delts}"/>`;
    if (sp.kb) o += `<circle cx="${p.hand[0].toFixed(1)}" cy="${(p.hand[1] + 10).toFixed(1)}" r="10" fill="var(--ink)"/>`;
    if (sp.bag) o += `<rect x="${(p.hand[0] - 11).toFixed(1)}" y="${(p.hand[1] + 2).toFixed(1)}" width="22" height="24" rx="6" fill="var(--rest)"/>`;
    return { svg: o, top: Math.min(...Object.values(p).map(q => q[1])) - 16 };
  }
  const figCache = {};
  function exFig(id, mode = 'anim') {
    const k = id + mode; if (figCache[k]) return figCache[k];
    const e = D.EX[id], pr = D.PAT[e.pat];
    const a = frame(pr[0], e), b = frame(pr[1], e);
    const top = Math.max(-10, Math.min(a.top, b.top, 120)), h = 210 - top;
    const inner = mode === 'b' ? b.svg : mode === 'a' ? a.svg : `<g class="fa">${a.svg}</g><g class="fb">${b.svg}</g>`;
    return (figCache[k] = `<svg viewBox="0 ${top.toFixed(0)} 260 ${h.toFixed(0)}" width="100%" role="img" aria-label="${esc(e.n)}" class="${mode === 'anim' ? 'anim' : ''}" style="display:block">${inner}</svg>`);
  }
  setInterval(() => { document.querySelectorAll('svg.anim').forEach(el => el.classList.toggle('b')); }, 1100);
  const sty = document.createElement('style'); sty.textContent = 'svg.anim .fb{display:none}svg.anim.b .fa{display:none}svg.anim.b .fb{display:inline}'; document.head.appendChild(sty);

  /* ---------- карта мышц ---------- */
  const SH = { f: [['delts', 'e', 64, 80, 11, 12], ['chest', 'p', 'M70 78 Q85 73 99 80 L99 108 Q84 115 72 104 Z'], ['biceps', 'e', 53, 113, 7, 17], ['forearms', 'e', 45, 160, 6, 20], ['diaphragm', 'p', 'M82 108 Q100 101 118 108 L118 113 Q100 107 82 113 Z'], ['serratus', 'e', 69, 112, 4, 10], ['abs', 'r', 88, 114, 24, 70], ['tva', 'r', 87, 186, 26, 9], ['obliques', 'p', 'M72 116 L85 119 L85 180 L76 186 Q69 150 72 116 Z'], ['hipflex', 'e', 88, 204, 6, 11], ['pelvic', 'e', 100, 214, 7, 5], ['quads', 'e', 84, 262, 12, 38], ['adductors', 'e', 95, 256, 4, 24], ['calves', 'e', 81, 340, 6, 24]], b: [['traps', 'p', 'M80 66 Q100 57 120 66 L112 100 L100 112 L88 100 Z'], ['delts', 'e', 64, 80, 11, 12], ['lats', 'p', 'M71 92 L97 112 L97 150 Q81 160 72 140 Z'], ['triceps', 'e', 53, 113, 7, 17], ['forearms', 'e', 45, 160, 6, 20], ['deepback', 'r', 97, 104, 6, 46], ['lowerback', 'r', 90, 150, 20, 40], ['glutes', 'e', 86, 213, 15, 16], ['gmed', 'e', 77, 196, 8, 7], ['hamstrings', 'e', 84, 268, 11, 34], ['calves', 'e', 83, 336, 9, 22]] };
  const MID = ['abs', 'lowerback', 'traps', 'diaphragm', 'tva', 'pelvic', 'deepback'];
  function shp(s, fill) { const [id, t] = s, a = `data-act="mus" data-v="${id}" style="fill:${fill(id)};cursor:pointer"`; if (t === 'e') return `<ellipse cx="${s[2]}" cy="${s[3]}" rx="${s[4]}" ry="${s[5]}" ${a}/>`; if (t === 'r') return `<rect x="${s[2]}" y="${s[3]}" width="${s[4]}" height="${s[5]}" rx="7" ${a}/>`; return `<path d="${s[2]}" ${a}/>`; }
  const SIL = '<circle cx="100" cy="32" r="17"/><rect x="92" y="46" width="16" height="14"/><path d="M64 70 Q100 60 136 70 L140 120 Q132 170 128 200 L72 200 Q68 170 60 120 Z"/><path d="M72 195 L128 195 L132 226 L68 226 Z"/>', LIMB = '<path d="M64 72 Q47 80 46 120 L41 176 Q39 200 37 214 L50 216 Q54 190 58 170 L66 120 Z"/><path d="M70 220 Q65 280 73 320 L75 382 L92 382 L94 320 Q100 270 99 225 Z"/>';
  function fig(v, fill, dx) { const side = SH[v].filter(s => !MID.includes(s[0])), mid = SH[v].filter(s => MID.includes(s[0])), m = side.map(s => shp(s, fill)).join(''); return `<g transform="translate(${dx} 0)"><g fill="var(--sil)">${SIL}${LIMB}<g transform="translate(200 0) scale(-1 1)">${LIMB}</g></g>${m}<g transform="translate(200 0) scale(-1 1)">${m}</g>${mid.map(s => shp(s, fill)).join('')}</g>`; }
  const bodyMap = fill => `<svg viewBox="0 0 420 390" width="100%" role="img" aria-label="${T`Карта мышц, спереди и сзади`}">${fig('f', fill, 0)}${fig('b', fill, 220)}</svg>`;
  const heat = f => `color-mix(in srgb, var(--acc) ${Math.round(clamp(f, 0, 1) * 100)}%, var(--musc))`;
  function fatigue() {
    const r = {}, now = Date.now();
    S.hist.forEach(h => { const k = Math.max(0, 1 - (now - h.t) / (72 * 3600e3)); if (!k) return; Object.entries(h.load || {}).forEach(([m, v]) => { r[m] = (r[m] || 0) + v * k; }); });
    Object.keys(r).forEach(m => { r[m] = clamp(r[m] / 8, 0, 1); });
    return r;
  }

  /* ---------- профиль и план ---------- */
  const DAYS = { 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 5, 6] };
  function trend() { const a = [...S.wt].sort((x, y) => x.d < y.d ? -1 : 1); let e = null; return a.map(o => { e = e == null ? o.w : e * .75 + o.w * .25; return { d: o.d, w: o.w, v: e }; }); }
  function curW() { const t = trend(); return t.length ? t[t.length - 1].v : S.prof.w; }
  const bmi = (w = curW()) => w / ((S.prof.h / 100) ** 2);
  function limits() { const l = new Set(S.prof.lim || []); if (bmi() >= 32) l.add('impact'); return l; }
  function inv() { return new Set(['chair', ...(S.prof.inv || [])]); }
  function avail(id) { const e = D.EX[id], I = inv(), Lm = limits(); if (e.eq && !e.eq.some(q => I.has(q))) return false; if (e.av && e.av.some(a => Lm.has(a))) return false; return true; }
  function needs(id) { const e = D.EX[id]; if (e.eq && !e.eq.some(q => inv().has(q))) return T('нужно: ') + e.eq.map(q => (D.INV.find(i => i[0] === q) || [q, q])[1].toLowerCase()).join(T(' или ')); if (e.av && e.av.some(a => limits().has(a))) return T('не рекомендуем при твоих ограничениях'); return ''; }
  const ladder = slot => (D.LAD[slot] || []).filter(avail);
  function pick(slot) { const l = ladder(slot); if (!l.length) return null; const off = S.prof && S.prof.sty ? ({ soft: -1, mid: 0, hard: 1 })[S.prof.sty.int] || 0 : 0; return l[clamp((S.lv[slot] || 0) + off, 0, l.length - 1)]; }
  function targets() {
    const p = S.prof, w = curW();
    const bmr = 10 * w + 6.25 * p.h - 5 * p.age + (p.sex === 'm' ? 5 : -161);
    const act = { 2: 1.375, 3: 1.45, 4: 1.55, 5: 1.6 }[p.days] || 1.45;
    const tdee = S.tdee || bmr * act;
    const adj = p.goal === 'cut' ? .8 : p.goal === 'bulk' ? 1.1 : 1;
    const k = Math.max(Math.round(tdee * adj / 10) * 10, p.sex === 'm' ? 1500 : 1200, Math.round(bmr / 10) * 10);
    const ref = bmi(w) >= 30 ? 25 * (p.h / 100) ** 2 : w;
    const pr = Math.round(ref * (p.goal === 'cut' ? 2 : p.goal === 'bulk' ? 1.8 : 1.6)), f = Math.round(ref * .8), c = Math.max(60, Math.round((k - pr * 4 - f * 9) / 4));
    return { k, p: pr, f, c, bmr: rnd(bmr), tdee: rnd(tdee), water: Math.round(w * 30 / 250) * 250 };
  }
  function stages() {
    const p = S.prof, start = p.w, tg = p.target || start, out = [];
    if (p.goal === 'cut' && tg < start) {
      const rate = Math.min(1, start * .0075);
      const first = Math.max(tg, R1(start - Math.min(6, start * .05)));
      out.push({ n: T('Мягкий старт'), from: start, to: first, rate: rate * .8, d: T('Привычка, техника, первые килограммы') });
      if (first > tg) { const mid = Math.max(tg, R1(first - 12)); out.push({ n: T('Сушка'), from: first, to: mid, rate, d: T('Основное снижение без потери мышц') }); if (mid > tg) out.push({ n: T('Сушка, часть 2'), from: mid, to: tg, rate: rate * .85, d: T('Темп медленнее — тело ближе к цели') }); }
      out.push({ n: T('Удержание'), from: tg, to: tg, rate: 0, d: T('Закрепляем вес и строим мышцы') });
    } else if (p.goal === 'bulk' && tg > start) {
      const r1 = p.exp === 'new' ? .25 : .15, first = Math.min(tg, R1(start + (p.exp === 'new' ? 5 : 3)));
      out.push({ n: T('Новичковый набор'), from: start, to: first, rate: r1, d: T('Самый быстрый рост силы и мышц') });
      if (first < tg) out.push({ n: T('Набор'), from: first, to: tg, rate: r1 * .6, d: T('Медленнее, зато качественно') });
      out.push({ n: T('Подсушка'), from: tg, to: tg, rate: 0, d: T('Проявить рельеф') });
    } else out.push({ n: T('Рекомпозиция'), from: start, to: start, rate: 0, d: T('Вес почти тот же, мышц больше, жира меньше') });
    out.forEach(s => { s.weeks = s.rate ? Math.abs(s.to - s.from) / s.rate : 12; });
    return out;
  }
  function replan() { const p = S.prof; p.w = R1(curW()); if (p.goal === 'keep') p.target = p.w; }
  function stageNow() {
    const st = stages(), w = curW(), up = S.prof.goal === 'bulk';
    let i = st.findIndex(s => s.rate && (up ? w < s.to - .3 : w > s.to + .3)); if (i < 0) i = st.length - 1;
    return { st, i, s: st[i] };
  }
  function realRate() { const t = trend(); if (t.length < 3) return null; const last = t[t.length - 1]; const base = [...t].reverse().find(o => (pd(last.d) - pd(o.d)) / 864e5 >= 10); if (!base) return null; const days = (pd(last.d) - pd(base.d)) / 864e5; return (last.v - base.v) / days * 7; }
  function forecast() {
    const { s, i, st } = stageNow(), w = curW();
    if (!s.rate) return { s, i, st, done: true };
    let rate = s.rate; const rr = realRate(), up = S.prof.goal === 'bulk';
    if (rr != null && (up ? rr > 0 : rr < 0)) rate = (rate + Math.abs(rr)) / 2;
    const weeks = Math.abs(w - s.to) / rate;
    return { s, i, st, rate, rr, a: addDays(new Date(), weeks * 7 * .85), b: addDays(new Date(), weeks * 7 * 1.2) };
  }
  function adaptive() {
    const t = trend(); if (t.length < 4) return null;
    const last = t[t.length - 1], first = t.find(o => (pd(last.d) - pd(o.d)) / 864e5 <= 28) || t[0];
    const days = (pd(last.d) - pd(first.d)) / 864e5; if (days < 14) return null;
    const logged = []; for (let d = pd(first.d); d <= pd(last.d); d = addDays(d, 1)) { const a = S.food[dk(d)]; if (a && a.length) logged.push(a.reduce((s, x) => s + x.k, 0)); }
    if (logged.length < 10) return null;
    const avg = logged.reduce((a, b) => a + b, 0) / logged.length;
    const td = Math.round((avg - (last.v - first.v) * 7700 / days) / 10) * 10, p = S.prof, bmr = 10 * last.v + 6.25 * p.h - 5 * p.age + (p.sex === 'm' ? 5 : -161);
    if (td < bmr * 1.1 || td > bmr * 2.4) return null; /* дневник неполный — такой расход не похож на правду */
    return { tdee: td, days: rnd(days), logged: logged.length, avg: rnd(avg) };
  }

  /* ---------- сборка тренировки ---------- */
  const trainDays = () => (S.prof.wdays && S.prof.wdays.length >= 2 ? S.prof.wdays : DAYS[S.prof.days] || DAYS[3]);
  function dayIdx(d = new Date()) { const dd = trainDays(), i = dd.indexOf(d.getDay()); if (i < 0) return -1; const wk = Math.floor((d - pd(S.chStart || dk())) / (7 * 864e5)); return i + Math.max(0, wk) * dd.length; }
  function template(idx) {
    const p = S.prof; let slots;
    if (p.days <= 3) slots = idx % 2 === 0 ? ['legs', 'push', 'hinge', 'pull', 'core', 'stab'] : ['hinge', 'pull', 'legs', 'push', 'stab', 'core2'];
    else slots = idx % 2 === 0 ? ['push', 'pull', 'arms', 'core'] : ['legs', 'hinge', 'stab', 'core'];
    if (p.goal === 'bulk' && p.days <= 3 && p.mins >= 25) slots.push('arms');
    if (p.goal === 'cut') slots.push('cardio');
    if (!mySty().core) slots = slots.filter(x => !['core', 'core2', 'stab'].includes(x));
    return slots;
  }
  function buildWorkout(idx) {
    const p = S.prof, st = mySty(), sets = Math.max(1, (p.mins <= 15 ? 2 : p.mins <= 25 ? 3 : 4) + (st.int === 'hard' ? 1 : st.int === 'soft' ? -1 : 0));
    let [lo, hi, rest] = p.goal === 'cut' ? [12, 15, 40] : p.goal === 'bulk' ? [8, 12, 75] : [10, 12, 60]; if (st.int === 'soft') { rest += 20; lo -= 2; hi -= 2; } if (st.int === 'hard') { rest = Math.max(25, rest - 15); lo += 2; hi += 3; }
    if (idx === 9) return buildCore();
    let slots = template(Math.max(0, idx)); if (p.mins <= 15) slots = slots.slice(0, 4);
    const items = [];
    slots.forEach(sl => {
      let id = sl === 'calves' ? 'calf' : sl === 'core2' ? null : pick(sl);
      if (sl === 'core2') { const l = ladder('core'), i = clamp(S.lv.core || 0, 0, l.length - 1); id = l[i + 1] || l[i - 1] || l[i]; }
      if (!id || items.some(x => x.id === id)) return;
      const e = D.EX[id], it = { id, slot: sl, sets: sl === 'cardio' ? Math.max(2, sets - 1) : sets, rest: sl === 'cardio' ? 30 : rest };
      if (e.type === 'time') it.sec = S.tsec[id] || (sl === 'cardio' ? 30 : 30 + 5 * clamp(S.lv[sl] || 0, 0, 6)); else { it.lo = lo; it.hi = hi; }
      items.push(it);
    });
    const key = p.days <= 3 ? (Math.max(0, idx) % 2 === 0 ? 'Всё тело · А' : 'Всё тело · Б') : (Math.max(0, idx) % 2 === 0 ? 'Верх тела' : 'Низ тела'), name = T(key);
    const warm = (st.warm === 'short' ? ['march', 'circles', 'chairsquat'] : st.warm === 'long' ? ['breath360', 'march', 'circles', 'ycatcow', 'birddog', 'hipflex', 'chairsquat', 'bstand'] : ['breath360', 'march', 'circles', 'birddog', 'chairsquat']).map(id => ({ id, sec: 30 }));
    const cool = ['sphinx', 'child', 'hipflex', 'chest', 'fold'].map(id => ({ id, sec: 30 }));
    const est = Math.round((warm.length * 30 + cool.length * 30 + items.reduce((s, it) => s + it.sets * ((it.sec || it.hi * 3) + it.rest), 0)) / 60);
    return { name, key, items, warm, cool, est };
  }

  function buildCore() {
    const at = (sl, d = 0) => { const l = ladder(sl); return l.length ? l[clamp((S.lv[sl] || 0) + d, 0, l.length - 1)] : null; };
    const ids = [at('core'), at('stab'), at('balance'), at('core', -1), at('stab', 1), at('open')].filter((x, i, a) => x && a.indexOf(x) === i);
    const items = ids.map(id => { const sl = D.EX[id].slot, it = { id, slot: sl, sets: 2, rest: 20 }; if (D.EX[id].type === 'time') it.sec = S.tsec[id] || 30 + 5 * clamp(S.lv[sl] || 0, 0, 4); else { it.lo = 8; it.hi = 12; } return it; });
    const warm = [{ id: 'breath360', sec: 45 }, { id: 'kegel', sec: 40 }], cool = [{ id: 'child', sec: 40 }, { id: 'breath360', sec: 40 }];
    const est = Math.round((85 + 80 + items.reduce((s, it) => s + it.sets * ((it.sec || it.hi * 3) + it.rest), 0)) / 60);
    return { name: T('Корпус'), key: 'Корпус', items, warm, cool, est };
  }


  function lessonList() {
    return D.KMOD.map(([m, t]) => { const ls = D.LESSONS.filter(l => (l.m || 'body') === m); if (!ls.length) return ''; const done = ls.filter(l => S.lessons.includes(l.id)).length; return `<div class="card"><div class="row"><h3 style="margin:0">${T(t)}</h3><span class="tag ${done === ls.length ? 'p' : ''}">${done}/${ls.length}</span></div><div class="list" style="margin-top:6px">${ls.map(l => `<button class="row" data-act="go" data-v="lesson-${l.id}" style="width:100%;text-align:left"><span><b>${esc(T(l.n))}</b><div class="lbl">${T`${l.min} мин`}${(S.quiz || {})[l.id] ? ' · ✓ ' + T('знание закреплено') : ''}</div></span><span class="${S.lessons.includes(l.id) ? 'tag p' : 'mute'}">${S.lessons.includes(l.id) ? T('прочитан') : '›'}</span></button>`).join('')}</div></div>`; }).join('');
  }
  /* ---------- мой стиль ---------- */
  const mySty = () => Object.assign({ cali: true, yoga: true, core: true, int: 'mid', warm: 'mid' }, (S.prof && S.prof.sty) || {});
  function styleHtml(o, act) {
    const s = o, seg = (k, opts) => `<div class="seg">${opts.map(([v, t]) => `<button class="${s[k] === v ? 'on' : ''}" data-act="${act}" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div>`;
    const tog = (k, t, d) => `<button class="card" data-act="${act}" data-k="${k}" data-v="tog" style="text-align:left;margin:0;border-width:2px;border-color:${s[k] ? 'var(--acc)' : 'var(--line)'}"><div class="row"><b style="font-size:16px">${t}</b><span class="tag ${s[k] ? 'p' : ''}">${s[k] ? T('вкл') : T('выкл')}</span></div><div class="lbl">${d}</div></button>`;
    return `<div style="display:grid;gap:8px">${tog('cali', T('Калистеника'), T('Сила с весом тела: приседы, отжимания, подтягивания'))}${tog('yoga', T('Йога'), T('Гибкость, спокойствие, дни отдыха'))}${tog('core', T('Корпус и баланс'), T('Пресс, стабилизаторы, равновесие'))}</div><h3 style="margin-top:14px">${T`Уровень`}</h3><p class="lbl" style="margin:0 0 6px">${T`Лёгкий — проще упражнения и больше отдыха. Тяжёлый — сложнее упражнения, больше повторов, меньше отдыха.`}</p>${seg('int', [['soft', T('Лёгкий')], ['mid', T('Нормальный')], ['hard', T('Тяжёлый')]])}<p class="lbl" style="margin:6px 0 0">${T`Медали: лёгкий — бронза, нормальный — серебро, тяжёлый — золото.`}</p><h3 style="margin-top:14px">${T`Разминка`}</h3>${seg('warm', [['short', T('Короткая')], ['mid', T('Обычная')], ['long', T('Длинная')]])}`;
  }
  function styleSet(o, k, v) { if (v === 'tog') { o[k] = !o[k]; if (!o.cali && !o.yoga && !o.core) { o[k] = true; toast(T('Оставь хотя бы одно направление')); } } else o[k] = v; }

  /* ---------- маршрутизация ---------- */
  const TABS = [['today', T('Сегодня'), '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'], ['train', T('Тренировки'), '<path d="M3 10v4M6 8v8M18 8v8M21 10v4M6 12h12"/>'], ['body', T('Тело'), '<circle cx="12" cy="5" r="2.5"/><path d="M12 8v7M8 10l4 2 4-2M9 21l3-6 3 6"/>'], ['food', T('Питание'), '<path d="M7 3v8a2 2 0 0 0 4 0V3M9 11v10M16 3c-2 2-2 6 0 8v10"/>'], ['prog', T('Прогресс'), '<path d="M4 19l5-6 4 3 7-9"/><path d="M15 7h5v5"/>']];
  const TABOF = { today: 'today', settings: 'today', train: 'train', timer: 'train', breath: 'train', body: 'body', ex: 'body', lesson: 'body', philo: 'body', yoga: 'train', rnew: 'food', redit: 'food', food: 'food', recipe: 'food', shop: 'food', prog: 'prog' };
  const route = () => { const h = location.hash.slice(1) || 'today'; return S.prof ? h : 'onb'; };
  const go = r => { if (location.hash.slice(1) === r) render(); else location.hash = r; };
  function render() {
    const r = route(), base = r.split('-')[0], scr = $('#scr');
    const hideTabs = r === 'onb' || r === 'player';
    $('#tabs').style.display = hideTabs ? 'none' : '';
    if (!hideTabs) $('#tabs').innerHTML = TABS.map(([k, t, ic], ti) => { t = (I.tabs && I.tabs[ti]) || t; return `<button class="${TABOF[base] === k ? 'on' : ''}" data-act="go" data-v="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic}</svg>${t}</button>`; }).join('');
    const V = { onb: vOnb, today: vToday, settings: vSettings, train: vTrain, player: vPlayer, timer: vTimer, breath: vBreath, body: vBody, ex: vEx, lesson: vLesson, philo: vPhilo, rnew: () => vRNew(), redit: vRNew, food: vFood, recipe: vRecipe, shop: vShop, prog: vProg, yoga: vYoga };
    scr.innerHTML = (V[base] || vToday)(r.slice(base.length + 1));
    if (document.getElementById('photos')) fillPhotos();
    let co = document.getElementById('cel'); if (ui.cel && ui.cel.length) { if (!co) { co = document.createElement('div'); co.id = 'cel'; document.body.appendChild(co); } co.innerHTML = celHtml(); } else if (co) co.remove();
  }
  let wl = null;
  async function wake() { const need = (W && !W.done && route() === 'player') || TM.run || (B && !B.done); try { if (need && !wl && navigator.wakeLock) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); } else if (!need && wl) { wl.release(); wl = null; } } catch (e) { } }
  setInterval(wake, 3000); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { wl = null; wake(); } });
  let lastRoute = '';
  window.addEventListener('hashchange', () => { const r = route(); if (r !== lastRoute) { $('#scr').scrollTop = 0; lastRoute = r; } render(); });
  const back = (to, t = T('Назад')) => `<button class="back" data-act="back" data-v="${to}">← ${t}</button>`;
  function ring(v, t, col, lab, unit = '') { const r = 26, C = 2 * Math.PI * r, f = t ? Math.min(1, v / t) : 0; return `<div style="text-align:center;flex:1 1 0"><svg width="66" height="66" viewBox="0 0 66 66" aria-hidden="true" style="width:100%;max-width:66px;height:auto"><circle cx="33" cy="33" r="${r}" fill="none" stroke="var(--soft)" stroke-width="7"/><circle cx="33" cy="33" r="${r}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - f)).toFixed(1)}" transform="rotate(-90 33 33)"/><text x="33" y="37" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">${Math.round(f * 100)}%</text></svg><div class="lbl" style="font-variant-numeric:tabular-nums;line-height:1.25"><b style="color:var(--ink)">${rnd(v)}</b> / ${rnd(t)}${unit}</div><div class="lbl">${lab}</div></div>`; }
  const dayFood = d => S.food[d] || [];
  const sumFood = d => dayFood(d).reduce((s, x) => ({ k: s.k + x.k, p: s.p + x.p, f: s.f + x.f, c: s.c + x.c }), { k: 0, p: 0, f: 0, c: 0 });
  const workedOn = d => S.hist.some(h => dk(new Date(h.t)) === d);
  function streak() { let n = 0, d = new Date(); if (!workedOn(dk(d)) && !isTrainDay(d)) d = addDays(d, -1); for (let i = 0; i < 400; i++) { const k = dk(d); if (workedOn(k)) n++; else if (isTrainDay(d) && k !== dk()) break; d = addDays(d, -1); if (S.chStart && dk(d) < S.chStart) break; } return n; }
  const isTrainDay = (d = new Date()) => trainDays().includes(d.getDay());

  /* ---------- игра: очки, уровни, серия, награды ---------- */
  const histOn = d => S.hist.filter(h => dk(new Date(h.t)) === d);
  const counted = h => h.ok !== false;
  const breathOn = d => S.breath.filter(b => dk(new Date(b.t)) === d);
  const activeOn = d => histOn(d).some(counted) || breathOn(d).length > 0;
  function xpOn(d, tw) {
    let x = 0;
    histOn(d).filter(counted).forEach(h => { x += h.mini ? 20 : Math.min(100, 50 + 2 * (h.sets || 0)); });
    x += Math.min(30, 15 * breathOn(d).length);
    x += 10 * Object.values(S.lessonsAt || {}).filter(v => v === d).length;
    if (dayFood(d).length >= 3) x += 10;
    if ((S.water[d] || 0) >= (tw || targets().water)) x += 5;
    if (S.wt.some(o => o.d === d)) x += 5;
    if ((S.photoDays || []).includes(d)) x += 10;
    x += 10 * (S.myr || []).filter(r => r.d === d).length;
    return x;
  }
  function xpTotal() {
    const days = new Set([...S.hist.map(h => dk(new Date(h.t))), ...S.breath.map(b => dk(new Date(b.t))), ...Object.values(S.lessonsAt || {}), ...Object.keys(S.food), ...Object.keys(S.water), ...S.wt.map(o => o.d), ...(S.photoDays || []), ...(S.myr || []).map(r => r.d)]);
    const tw = targets().water; let x = 0; days.forEach(d => { x += xpOn(d, tw); }); return x;
  }
  const lvlOf = x => Math.floor(Math.sqrt(x / 40)) + 1;
  const lvlBase = L => 40 * (L - 1) * (L - 1);
  const weekKey = d => dk(addDays(d, -((d.getDay() + 6) % 7)));
  function streakInfo() {
    let n = 0, d = new Date(); const used = {}, today = activeOn(dk(d));
    if (!today) d = addDays(d, -1);
    for (let i = 0; i < 1500; i++) { const k = dk(d); if (activeOn(k)) n++; else { const wk = weekKey(d); if (used[wk]) break; used[wk] = 1; } d = addDays(d, -1); }
    return { n, today, froze: !!used[weekKey(new Date())] };
  }
  const DGOAL = [[30, T('Лёгкая')], [60, T('Средняя')], [120, T('Серьёзная')]];
  function badgeOk() {
    const cnt = S.hist.filter(h => counted(h) && !h.mini).length, best = S.best || 0, t = targets();
    const daysW = Object.keys(S.water).filter(d => S.water[d] >= t.water).length, daysF = Object.keys(S.food).filter(d => S.food[d].length).length;
    const w0 = S.wt.length ? [...S.wt].sort((a, b) => a.d < b.d ? -1 : 1)[0].w : S.prof.w, dw = curW() - w0;
    return {
      first: cnt >= 1, mini: S.hist.some(h => h.mini && counted(h)), s3: best >= 3, s7: best >= 7, s30: best >= 30, w10: cnt >= 10, w50: cnt >= 50,
      pr: S.hist.some(h => h.pr), floor: S.hist.some(h => (h.ex || []).some(x => ['pushup', 'declinepush', 'pikepush'].includes(x.id))),
      breath5: S.breath.length >= 5, hold2: S.breath.some(b => (b.h || []).some(x => x >= 120)), water7: daysW >= 7, food14: daysF >= 14,
      chef: (S.myr || []).length > 0, photo: (S.selfies || 0) > 0, lessons: D.LESSONS.every(l => S.lessons.includes(l.id)),
      kg: S.prof.goal === 'cut' ? dw <= -5 : S.prof.goal === 'bulk' ? dw >= 3 : false, lvl5: lvlOf(xpTotal()) >= 5
    };
  }
  function award(silent) {
    if (!S.prof) return;
    S.badges = S.badges || {}; const st = streakInfo().n; S.best = Math.max(S.best || 0, st);
    const ok = badgeOk(), got = [];
    Object.keys(D.BADGES).forEach(id => { if (ok[id] && !S.badges[id]) { S.badges[id] = dk(); got.push(D.BADGES[id][0] + ' ' + D.BADGES[id][1]); } });
    if (got.length) save();
    rewardsCheck(silent); if (!silent && ui.cel && ui.cel.length) render();
  }

  /* ---------- награды: ежедневность, знания, тело ---------- */
  const STG = ['Новичок', 'Ученик', 'Практик', 'Боец', 'Знаток', 'Наставник', 'Мудрец', 'Хранитель', 'Легенда'], ROM = ['', '', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  const MICON = { yoga: '<path d="M32 46c-7-5-9-13-6-22 4 3 6 7 6 12 0-5 2-9 6-12 3 9 1 17-6 22z"/><path d="M32 46c-6 1-13-1-18-7 5-2 10-1 14 2M32 46c6 1 13-1 18-7-5-2-10-1-14 2"/>', cali: '<path d="M10 10h44M22 10v14M42 10v14"/><circle cx="22" cy="32" r="8"/><circle cx="42" cy="32" r="8"/>', plank: '<circle cx="32" cy="35" r="15"/><path d="M32 35V25M27 13h10M32 13v5M44 22l3-3"/>', breath: '<path d="M12 26c6-6 12 6 18 0s12 6 18 0M12 36c6-6 12 6 18 0s12 6 18 0M18 46c5-4 9 4 14 0"/>', balance: '<ellipse cx="32" cy="46" rx="15" ry="5"/><ellipse cx="32" cy="34" rx="11" ry="4.5"/><ellipse cx="32" cy="23" rx="7" ry="4"/><circle cx="32" cy="14" r="3"/>', flex: '<path d="M14 48C14 26 26 14 48 14"/><path d="M22 48c0-15 8-24 26-26"/><circle cx="48" cy="14" r="3"/>', know: '<path d="M14 18c7-3 13-3 18 2 5-5 11-5 18-2v28c-7-3-13-3-18 2-5-5-11-5-18-2z"/><path d="M32 20v28"/>', grat: '<path d="M32 48C18 39 13 31 16 23c3-7 12-7 16 0 4-7 13-7 16 0 3 8-2 16-16 25z"/>', core: '<path d="M32 10l18 8v14c0 11-8 18-18 22-10-4-18-11-18-22V18z"/><path d="M32 22v20M24 30h16"/>' };
  const BIMG = { yoga: 'badges/yoga.jpg', cali: 'badges/cali.jpg', balance: 'badges/balance.jpg', breath: 'badges/breath.jpg', core: 'badges/core.jpg', plank: 'badges/plank.jpg', flex: 'badges/flex.jpg', know: 'badges/know.jpg', grat: 'badges/grat.jpg' };
  function medal(ic, st0, s = 64, circ = -1) {
    if (BIMG[ic]) { const on = st0 >= 0, ring = !on ? 'var(--line)' : circ >= 0 ? ['#B87333', '#C0C0C8', '#E8A33D'][Math.min(circ, 2)] : 'var(--acc)', bw = Math.max(2, s / 36) * (on && st0 >= 8 ? 2 : 1); return `<img src="${BIMG[ic]}" width="${s}" height="${s}" alt="" style="display:inline-block;border-radius:50%;box-shadow:0 0 0 ${bw}px ${ring};background:#111214;vertical-align:middle;${on ? '' : 'opacity:.35;filter:grayscale(1)'}">`; }
    const st = st0 < 0 ? -1 : [0, 0, 1, 1, 2, 2, 3, 3, 4][Math.min(st0, 8)];
    const G = '#E8A33D', A = 'var(--acc)';
    if (st < 0) return `<svg width="${s}" height="${s}" viewBox="0 0 88 88" aria-hidden="true"><circle cx="44" cy="44" r="40" fill="none" stroke="var(--line)" stroke-width="3" stroke-dasharray="6 6"/><g transform="translate(12 12)" fill="none" stroke="var(--mute)" opacity=".5" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${MICON[ic]}</g></svg>`;
    const k = Math.min(st, 4), fill = k < 2 ? 'var(--card)' : k < 4 ? A : '#17181c', ring = k === 3 ? G : A, icc = k < 2 ? A : '#fff';
    let o = `<svg width="${s}" height="${s}" viewBox="0 0 88 88" aria-hidden="true"><circle cx="44" cy="44" r="40" fill="${fill}" stroke="${ring}" stroke-width="${k >= 3 ? 5 : 4}"/>`;
    if (k >= 1) o += `<circle cx="44" cy="44" r="33" fill="none" stroke="${k >= 3 ? G : A}" stroke-width="1.6" opacity=".8"/>`;
    if (k === 4) for (let a = 0; a < 360; a += 30) o += `<circle cx="${(44 + 38 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(44 + 38 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="2.2" fill="${G}"/>`;
    if (circ != null && circ >= 0 && st >= 0) o += `<circle cx="44" cy="80" r="5" fill="${['#B87333', '#C0C0C8', '#E8A33D'][Math.min(circ, 2)]}" stroke="#17181c" stroke-width="1.2"/>`;
    return o + `<g transform="translate(12 12)" fill="none" stroke="${icc}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${MICON[ic]}</g></svg>`;
  }
  const DIMG = { 10: 'd10' }, RIMG = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'r8', 'r9'];
  function picMedal(src, on, s, ring, bw) { return `<img src="badges/${src}.jpg" width="${s}" height="${s}" alt="" style="display:inline-block;border-radius:50%;box-shadow:0 0 0 ${bw || Math.max(2, s / 36)}px ${on ? ring : 'var(--line)'};background:#111214;vertical-align:middle;${on ? '' : 'opacity:.35;filter:grayscale(1)'}">`; }
  function rankMedal(i, circ, s = 64) { if (i < 0) return picMedal(RIMG[0], false, s); const ring = circ >= 0 ? ['#B87333', '#C0C0C8', '#E8A33D'][Math.min(circ, 2)] : 'var(--acc)'; return picMedal(RIMG[Math.min(i, 8)], true, s, ring, Math.max(2, s / 36) * (i >= 8 ? 2 : 1)); }
  function dayMedal(n, on, s = 64) {
    if (DIMG[n]) return picMedal(DIMG[n], on, s, 'var(--acc)');
    const fs = n >= 1000 ? 18 : 22;
    if (!on) return `<svg width="${s}" height="${s}" viewBox="0 0 88 88" aria-hidden="true"><circle cx="44" cy="44" r="40" fill="none" stroke="var(--line)" stroke-width="3" stroke-dasharray="6 6"/><text x="44" y="51" text-anchor="middle" font-family="Unbounded,Onest,sans-serif" font-weight="700" font-size="${fs}" fill="var(--mute)" opacity=".6">${n}</text></svg>`;
    return `<svg width="${s}" height="${s}" viewBox="0 0 88 88" aria-hidden="true"><circle cx="44" cy="44" r="40" fill="#17181c" stroke="var(--acc)" stroke-width="4"/><path d="M44 10c3 6 9 9 9 16a9 9 0 0 1-18 0c0-4 3-6 3-10 3 2 4 4 4 6 1-4 2-8 2-12z" fill="var(--acc)"/><text x="44" y="62" text-anchor="middle" font-family="Unbounded,Onest,sans-serif" font-weight="700" font-size="${fs}" fill="#fff">${n}</text></svg>`;
  }
  const DAYM = [[10, 'Десятка'], [30, 'Месяц'], [50, 'Полсотни'], [100, 'Сотня'], [200, 'Двести'], [365, 'Год практики'], [500, 'Пятьсот'], [730, 'Два года'], [1000, 'Тысяча'], [1500, 'Полторы тысячи'], [2000, 'Две тысячи'], [3000, 'Три тысячи']];
  function dayMarks(upTo) { const m = DAYM.slice(); let n = 3500; while (m[m.length - 1][0] < upTo + 1) { m.push([n, `${n}`]); n += 500; } return m; }
  const actDays = () => new Set([...S.hist.filter(counted).map(h => dk(new Date(h.t))), ...S.breath.map(b => dk(new Date(b.t)))]).size;
  function dayTitle() { const n = actDays(), m = dayMarks(n); let cur = null, nx = m[0]; m.forEach((x, i) => { if (n >= x[0]) { cur = x; nx = m[i + 1]; } }); return { n, cur, nx }; }
  const DIRS = [
    ['know', 'Знания', 'знаний', [100, 300, 700, 1500, 3000, 5000, 7500, 10000, 15000], 1, () => kPoints(), ['очко знаний', 'очка знаний', 'очков знаний']],
    ['cali', 'Калистеника', 'калистеники', [5, 20, 50, 100, 200, 350, 500, 750, 1000], 1, () => S.hist.filter(h => counted(h) && !h.mini && h.name !== 'Корпус').length, ['тренировка', 'тренировки', 'тренировок']],
    ['yoga', 'Йога', 'йоги', [5, 20, 50, 100, 200, 350, 500, 750, 1000], 1, () => S.hist.filter(h => counted(h) && h.yoga && !h.med).length, ['практика', 'практики', 'практик']],
    ['core', 'Корпус', 'корпуса', [3, 10, 25, 50, 100, 175, 250, 375, 500], 1, () => S.hist.filter(h => counted(h) && h.name === 'Корпус').length, ['тренировка', 'тренировки', 'тренировок']],
    ['plank', 'Планка', 'планки', [30, 60, 120, 180, 300, 600, 900, 1800, 3600], 0, () => Math.max(0, ...S.hist.flatMap(h => (h.ex || []).filter(x => x.id === 'plank' || x.id === 'kneeplank').flatMap(x => x.sets))), ['с', 'с', 'с']],
    ['breath', 'Дыхание', 'дыхания', [5, 20, 50, 100, 200, 350, 500, 750, 1000], 1, () => S.breath.length + S.hist.filter(h => h.med).length, ['практика', 'практики', 'практик']],
    ['balance', 'Баланс', 'баланса', [15, 30, 45, 60, 90, 120, 180, 240, 300], 0, () => Math.max(0, ...(S.bal || []).map(b => b.v)), ['с', 'с', 'с']],
    ['flex', 'Гибкость', 'гибкости', [1, 3, 6, 9, 12, 15, 18, 21, 25], 0, () => { const f = S.flex || []; return f.length ? 1 + Math.max(0, f[0].v - Math.min(...f.map(x => x.v))) : 0; }, ['см', 'см', 'см']],
    ['grat', 'Благодарность', 'благодарности', [3, 7, 30, 60, 100, 180, 365, 700, 1000], 1, () => Object.keys(S.grat || {}).length, ['запись', 'записи', 'записей']]
  ];
  const kPoints = () => S.lessons.length * 10 + Object.keys(S.quiz || {}).length * 10 + Object.keys(S.kn || {}).length * 5 + (S.rvp || 0) * 2;
  function reviewQs() { const pool = []; Object.keys(D.QUIZ).forEach(id => { if (S.lessons.includes(id) || S.lessons.length < 3) D.QUIZ[id].forEach((q, qi) => pool.push([id, qi, q])); }); let x = Math.floor(pd(dk()) / 864e5) * 9301 + 49297; const r = () => (x = (x * 9301 + 49297) % 233280) / 233280; const out = []; while (out.length < Math.min(5, pool.length)) { const p = pool[Math.floor(r() * pool.length)]; if (!out.includes(p)) out.push(p); } return out; }
  const TIERN = ['бронза', 'серебро', 'золото'], LVLN = ['лёгкий', 'нормальный', 'тяжёлый'], TIERK = ['soft', 'mid', 'hard'];
  const curTier = () => ({ soft: 0, mid: 1, hard: 2 })[mySty().int] ?? 1;
  const hTier = h => h.tier ?? 1;
  function stageOf(dir) {
    const [key, , , th, cyc, fn] = dir, top = th[8];
    let tier = 0, v;
    if (['cali', 'yoga', 'core'].includes(key)) {
      const cnt = t => S.hist.filter(h => counted(h) && hTier(h) === t && (key === 'cali' ? !h.mini && h.name !== 'Корпус' : key === 'yoga' ? h.yoga && !h.med : h.name === 'Корпус')).length;
      const c = [0, 1, 2].map(cnt); tier = c[2] ? 2 : c[1] ? 1 : 0; if (curTier() > tier) tier = curTier(); v = c[tier];
    } else if (cyc) { const v0 = fn(); tier = Math.min(2, Math.floor(v0 / top)); v = v0 - tier * top; if (tier === 2 && v >= top) v = top; }
    else v = fn();
    let i = -1; th.forEach((t, k) => { if (v >= t) i = k; });
    const tn = (cyc || ['cali', 'yoga', 'core'].includes(key)) ? T(TIERN[tier]) : '';
    const name = i < 0 ? null : T(STG[i]) + (tn ? ` · ${tn}` : '');
    const atTop = i >= 8, next = atTop ? top : th[i + 1], prev = i < 0 ? 0 : th[i];
    const nextName = atTop ? T('Легенда') : T(STG[i + 1]);
    return { i, circ: tn ? tier : -1, tier, v, name, next, prev, nextName, rank: i < 0 ? -1 + tier * 9 : i + tier * 9, top: atTop, cyc: !!cyc };
  }
  function rewardsCheck(silent) {
    S.rw = S.rw || {}; const q = [];
    DIRS.forEach(dir => { const st = stageOf(dir), was = S.rw[dir[0]] == null ? -1 : S.rw[dir[0]]; if (st.rank > was) { S.rw[dir[0]] = st.rank; q.push({ ic: dir[0], st: st.i, circ: st.circ, t: `${st.name} ${T(dir[2])}`, sub: `${st.v} ${T(dir[6][2])}`, nextTier: st.i === 8 && st.tier < 2 && ['cali', 'yoga', 'core'].includes(dir[0]) ? st.tier + 1 : null, m: st.i === 8 && st.tier < 2 ? T`Легенда · ${T(TIERN[st.tier])}. Ты способен на большее. Следующий уровень — ${T(LVLN[st.tier + 1])}: упражнения сложнее, а медали — ${st.tier ? T('золотые') : T('серебряные')}.` : st.i === 8 ? T('Легенда · золото. Вершина всего пути. Ты прошёл его целиком.') : dir[0] === 'know' ? T('Знание — тоже сила. Ты понимаешь, что делаешь и зачем.') : T('Каждая практика — это выбор себя. Поблагодари тело за этот путь.') }); } });
    const dt = dayTitle(); if (dt.cur && (S.rw.days || 0) < dt.cur[0]) { S.rw.days = dt.cur[0]; q.push({ day: dt.cur[0], t: T(dt.cur[1]), sub: `${dt.cur[0]} ${T('дней практики')}`, m: T`${dt.cur[0]} раз ты выбрал себя. Спасибо твоему телу.` }); }
    if (q.length) { save(); if (!silent) { ui.cel = (ui.cel || []).concat(q.sort((x, y) => (y.day ? 99 : y.st + 9 * (y.circ || 0)) - (x.day ? 99 : x.st + 9 * (x.circ || 0))).slice(0, 3)); beep(1175, .25); } }
  }
  function celHtml() {
    const c = ui.cel[0], conf = [[40, 90, 20], [330, 120, -30], [80, 200, 45], [300, 230, 15], [60, 330, -20], [340, 340, 35], [150, 70, 10], [250, 60, -15], [20, 250, 60], [360, 260, -50]].map(([x, y, r], i) => `<rect x="${x}" y="${y}" width="8" height="14" rx="2" fill="${i % 2 ? '#E8A33D' : '#ff4b2b'}" transform="rotate(${r} ${x} ${y})"/>`).join('');
    return `<div style="position:fixed;inset:0;z-index:50;background:#17181c;color:#ECE8E0;display:flex;flex-direction:column;align-items:center;padding:60px 24px 28px;text-align:center"><svg width="390" height="420" style="position:absolute;left:50%;margin-left:-195px;top:0;pointer-events:none">${conf}</svg><div style="font-size:14px;opacity:.7;margin-top:30px">${c.day ? T('Новое звание') : T('Новый этап')}</div><div style="margin-top:22px">${c.day ? dayMedal(c.day, true, 170) : rankMedal(c.st, c.circ == null ? -1 : c.circ, 170)}</div><h1 style="margin:22px 0 4px;font-size:28px;color:#ECE8E0">${esc(c.t)}</h1><div style="opacity:.75">${esc(c.sub)}</div><p style="font-size:17px;line-height:1.5;margin:20px 6px 0;max-width:340px">${esc(c.m)}</p><div style="flex:1"></div><div style="width:100%;max-width:420px;display:flex;flex-direction:column;gap:10px"><button class="btn" data-act="celshare">${T`Поделиться`}</button>${c.nextTier != null && curTier() < c.nextTier ? `<button class="btn" data-act="celtier" data-v="${c.nextTier}">${T`Перейти на ${T(LVLN[c.nextTier])} уровень`}</button>` : ''}<button class="btn" data-act="celok" style="background:rgba(255,255,255,.1);color:#ECE8E0">${T`Спасибо телу`}${ui.cel.length > 1 ? ` · ${T`ещё ${ui.cel.length - 1}`}` : ''}</button></div></div>`;
  }
  function rewardsHtml() {
    const dt = dayTitle(), pct = (v, a, b) => Math.max(3, Math.min(100, Math.round((v - a) / ((b - a) || 1) * 100)));
    const marks = dayMarks(dt.n).slice(0, Math.max(6, dayMarks(dt.n).findIndex(x => x[0] > dt.n) + 2));
    let h = `<div class="card dark"><div class="row"><div><div class="lbl">${T`Твоё звание`}</div><b style="font:700 19px Unbounded,Onest,sans-serif">${dt.cur ? esc(T(dt.cur[1])) : T('Начало пути')} · ${dt.n} ${pl(dt.n, T('день'), T('дня'), T('дней'))}</b><div class="lbl" style="margin-top:4px">${T`до «${esc(T(dt.nx[1]))}»: ещё ${dt.nx[0] - dt.n}`}</div></div>${dayMedal(dt.cur ? dt.cur[0] : 10, !!dt.cur, 58)}</div></div>`;
    h += `<div class="card"><h3>${T`Ежедневность`}</h3><div style="display:flex;gap:10px;overflow-x:auto;padding-bottom:4px">${marks.map(([n, t]) => `<div style="flex:none;width:72px;text-align:center">${dayMedal(n, dt.n >= n, 60)}<div class="lbl" style="font-size:11px;line-height:1.2">${esc(T(t))}</div></div>`).join('')}</div></div>`;
    const sum = ['know', 'yoga', 'cali'].map(k => DIRS.find(x => x[0] === k));
    h += `<h2 style="margin:16px 0 8px">${T`Три пути`}</h2>`;
    const row = (dir, label) => { const s = stageOf(dir); return `<div class="card row" style="gap:12px;align-items:center">${rankMedal(s.i, s.circ, 56)}<div style="flex:1;min-width:0"><div class="lbl">${label}</div><b style="font-size:17px">${s.name || T('Ещё не начато')}</b><div class="bar" style="margin:8px 0 6px"><i style="width:${pct(s.v, s.prev, s.next)}%"></i></div><div class="lbl">${(() => { const r = Math.max(0, s.next - s.v); return r ? T`до «${s.nextName}»: ещё ${r} ${pl(r, T(dir[6][0]), T(dir[6][1]), T(dir[6][2]))}` : T('Вершина пути достигнута'); })()}</div></div></div>`; };
    h += `<div class="card row" style="gap:12px;align-items:center">${dayMedal(dt.cur ? dt.cur[0] : 10, !!dt.cur, 56)}<div style="flex:1;min-width:0"><div class="lbl">${T`Ежедневность`}</div><b style="font-size:17px">${dt.cur ? esc(T(dt.cur[1])) : T('Начало пути')}</b><div class="bar" style="margin:8px 0 6px"><i style="width:${pct(dt.n, dt.cur ? dt.cur[0] : 0, dt.nx[0])}%"></i></div><div class="lbl">${T`до «${esc(T(dt.nx[1]))}»: ещё ${dt.nx[0] - dt.n} ${pl(dt.nx[0] - dt.n, T('день'), T('дня'), T('дней'))}`}</div></div></div>`;
    h += row(sum[0], T('Знания'));
    { const best = DIRS.filter(x => x[0] !== 'know').map(x => [x, stageOf(x)]).sort((a, b) => b[1].i - a[1].i || b[1].v - a[1].v)[0][0]; h += row(best, `${T('Тело')} · ${T(best[1])}`); }
    h += `<div class="card"><h3>${T`Все направления`}</h3><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px 6px">${DIRS.map(dir => { const s = stageOf(dir); return `<div style="text-align:center">${medal(dir[0], s.i, 58, s.circ)}<b style="display:block;font-size:12px">${T(dir[1])}</b><div class="lbl" style="font-size:11px">${s.name || T('ещё не начато')}</div></div>`; }).join('')}</div></div>`;
    return h;
  }

  const FLAME = `<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" style="vertical-align:-3px"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-5 0-9z" fill="#ff7a1a"/></svg>`;
  function support(si) {
    const y = dk(addDays(new Date(), -1)), y2 = dk(addDays(new Date(), -2));
    const last = [...S.hist.filter(counted).map(h => h.t), ...S.breath.map(b => b.t)].sort((a, b) => b - a)[0];
    if (!si.today && last) {
      const gap = Math.floor((pd(dk()) - pd(dk(new Date(last)))) / 864e5);
      if (gap >= 3) return [T('С возвращением!'), T('Начнём мягко: даже 2 минуты сегодня вернут тебя в ритм. Тело всё помнит.')];
      if (!activeOn(y) && activeOn(y2)) return [T('Вчера не получилось — это нормально'), si.froze ? T('Сработала заморозка: серия сохранена. Главное — не пропустить два дня подряд.') : T('Главное — не пропустить два дня подряд. Сегодня хватит и 2 минут.')];
    }
    if (si.today && [3, 7, 14, 30, 50, 100].includes(si.n)) return [T`${si.n} ${pl(si.n, T('день'), T('дня'), T('дней'))} подряд!`, T('Это уже привычка. Гордись собой — так и меняется тело.')];
    return null;
  }

  /* ---------- фотодневник (хранится только на телефоне) ---------- */
  const PDB = { db: null };
  function pdb() { return new Promise((ok, no) => { if (PDB.db) return ok(PDB.db); try { const r = indexedDB.open('somi-photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath: 'id' }); r.onsuccess = () => { PDB.db = r.result; ok(PDB.db); }; r.onerror = () => no(r.error); } catch (e) { no(e); } }); }
  async function photoAll() { const db = await pdb(); return new Promise(ok => { const out = [], tx = db.transaction('p').objectStore('p').openCursor(); tx.onsuccess = e => { const c = e.target.result; if (c) { out.push(c.value); c.continue(); } else ok(out.sort((a, b) => a.t - b.t)); }; tx.onerror = () => ok([]); }); }
  async function photoPut(o) { const db = await pdb(); return new Promise((ok, no) => { const tx = db.transaction('p', 'readwrite'); tx.objectStore('p').put(o); tx.oncomplete = ok; tx.onerror = () => no(tx.error); }); }
  async function photoDel(id) { const db = await pdb(); return new Promise(ok => { const tx = db.transaction('p', 'readwrite'); tx.objectStore('p').delete(id); tx.oncomplete = ok; tx.onerror = ok; }); }
  function shrink(file) { return new Promise((ok, no) => { const fr = new FileReader(); fr.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', .75)); }; im.onerror = no; im.src = fr.result; }; fr.onerror = no; fr.readAsDataURL(file); }); }
  let photoKind = 'selfie';
  function pickPhoto(kind) { photoKind = kind; let inp = document.getElementById('photoIn'); if (!inp) { inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.id = 'photoIn'; inp.style.display = 'none'; document.body.appendChild(inp); inp.addEventListener('change', async () => { const f = inp.files && inp.files[0]; inp.value = ''; if (!f) return; try { const data = await shrink(f); await photoPut({ id: 'p' + Date.now(), t: Date.now(), d: dk(), kind: photoKind, data }); S.photoDays = Array.from(new Set([...(S.photoDays || []), dk()])); if (photoKind === 'selfie') S.selfies = (S.selfies || 0) + 1; save(); toast(photoKind === 'selfie' ? T('Фото-пруф сохранён. +10 XP') : T('Фото сохранено в фотодневник')); award(); if (W && W.done) W.selfie = true; render(); } catch (e) { toast(T('Не получилось сохранить фото')); } }); } inp.setAttribute('capture', kind === 'selfie' ? 'user' : 'environment'); inp.click(); }
  const selfieBtn = () => W && W.selfie ? `<div class="card okbox small">${T`Фото-пруф сохранён ✓`}</div>` : `<button class="btn sec" data-act="selfie" style="margin-bottom:10px">${T`Сделать фото-пруф (+10 XP)`}</button><p class="fab-note" style="margin-top:-4px">${T`Фото хранится только на твоём телефоне`}</p>`;
  async function fillPhotos() {
    const box = document.getElementById('photos'); if (!box) return; let all = [];
    try { all = await photoAll(); } catch (e) { box.innerHTML = `<div class="empty">${T`Фото недоступны в этом браузере`}</div>`; return; }
    if (!document.getElementById('photos')) return;
    const body = all.filter(p => p.kind === 'body'), recent = all.slice(-9).reverse();
    let h = '';
    if (body.length >= 2) { const a = body[0], b = body[body.length - 1]; h += `<div class="lbl" style="margin-bottom:6px">${T`До и после`}</div><div class="grid2" style="margin-bottom:10px">${[a, b].map(p => `<div><img src="${p.data}" alt="" style="width:100%;border-radius:12px;aspect-ratio:3/4;object-fit:cover"><div class="lbl" style="text-align:center">${fd(new Date(p.t))}</div></div>`).join('')}</div>`; }
    h += recent.length ? `<div class="grid3">${recent.map(p => `<div style="position:relative"><img src="${p.data}" alt="" style="width:100%;border-radius:10px;aspect-ratio:1;object-fit:cover"><div class="lbl" style="text-align:center">${fd(new Date(p.t))}${p.kind === 'selfie' ? ' · ' + T('пруф') : ''}</div><button class="chip" data-act="pdel" data-v="${p.id}" aria-label="${T`Удалить`}" style="position:absolute;top:4px;right:4px;width:32px;height:32px;min-height:32px;padding:0;justify-content:center;background:${ui.pdel === p.id ? 'var(--acc)' : 'var(--card)'};color:${ui.pdel === p.id ? '#fff' : 'inherit'}">✕</button></div>`).join('')}</div>${ui.pdel ? `<p class="small" style="margin:8px 0 0">${T`Нажми ✕ ещё раз, чтобы удалить фото навсегда.`}</p>` : ''}` : `<div class="empty">${T`Пока нет фото. Сфотографируйся сегодня — через месяц будет с чем сравнить.`}</div>`;
    box.innerHTML = h;
  }

  /* ---------- анкета ---------- */
  const LANGS = [['ru', 'Русский'], ['en', 'English'], ['pl', 'Polski'], ['uk', 'Українська'], ['es', 'Español'], ['tr', 'Türkçe']];
  const langPicker = () => `<div class="gap" style="margin:4px 0 14px" role="group" aria-label="Language">${LANGS.map(([k, t]) => `<button class="chip ${I.code === k ? 'on' : ''}" data-act="lang" data-v="${k}" lang="${k}" style="min-height:36px;font-size:13px">${t}</button>`).join('')}</div>`;
  const GOALS = [['cut', T('Похудеть'), T('Сушка без потери мышц')], ['keep', T('Подтянуться'), T('Вес тот же, тело крепче')], ['bulk', T('Набрать массу'), T('Больше мышц и силы')], ['yoga', T('Йога'), T('Гибкость, спокойствие, здоровая спина — без силовых')]];
  const LIMS = [['knees', T('Колени')], ['back', T('Спина')], ['shoulders', T('Плечи')], ['impact', T('Без прыжков')]];
  function vOnb() {
    const o = ui.ob || (ui.ob = { name: '', goal: 'cut', sex: 'm', age: 30, h: 178, w: 85, target: 78, exp: 'new', days: 3, mins: 25, inv: [], lim: [], why: '' });
    const s = ui.obStep, steps = 6;
    const head = `<div class="lbl" style="margin-top:8px">${T`Шаг ${s + 1} из ${steps}`}</div><div class="bar" style="margin:6px 0 16px"><i style="width:${(s + 1) / steps * 100}%"></i></div>`;
    let h = '';
    if (s === 0) h = `${langPicker()}<h1>${T`Привет! Это «Somi»`}</h1><p class="mute">${T`Домашний тренер, который объясняет, что ты делаешь и зачем. Ответь на несколько вопросов — соберу план тренировок и питания под тебя.`}</p><label class="lbl" for="obName">${T`Как тебя зовут?`}</label><input id="obName" data-ob="name" value="${esc(o.name)}" placeholder="${T`Имя`}" autocomplete="given-name"><h2 style="margin-top:18px">${T`Какая цель?`}</h2><div style="display:grid;gap:10px">${GOALS.map(([k, t, d]) => `<button class="card" data-act="obset" data-k="goal" data-v="${k}" style="text-align:left;margin:0;border-width:2px;border-color:${o.goal === k ? 'var(--acc)' : 'var(--line)'}"><b style="font-size:16px">${t}</b><div class="lbl">${d}</div></button>`).join('')}</div>`;
    if (s === 1) h = `<h1>${T`О тебе`}</h1><div class="seg">${[['m', T('Мужчина')], ['f', T('Женщина')]].map(([k, t]) => `<button class="${o.sex === k ? 'on' : ''}" data-act="obset" data-k="sex" data-v="${k}">${t}</button>`).join('')}</div>${[['age', T('Возраст'), 16, 80, ''], ['h', T('Рост'), 140, 210, T(' см')], ['w', T('Вес сейчас'), 40, 250, T(' кг')]].map(([k, l, a, b, u]) => `<div class="card"><div class="row" style="flex-wrap:wrap"><span class="lbl">${l}</span><span class="row" style="gap:6px"><button class="chip" data-act="obstep" data-k="${k}" data-v="-1" aria-label="${T`Меньше`}" style="width:40px;justify-content:center;padding:0">−</button><span class="big num" id="ob-${k}" style="min-width:3.4em;text-align:center">${o[k]}${u}</span><button class="chip" data-act="obstep" data-k="${k}" data-v="1" aria-label="${T`Больше`}" style="width:40px;justify-content:center;padding:0">+</button></span></div><input type="range" min="${a}" max="${b}" value="${o[k]}" data-ob="${k}" data-u="${u}" style="accent-color:var(--acc);padding:0;border:0;background:none" aria-label="${l}"></div>`).join('')}`;
    if (s === 2) { const ideal = R1(24 * (o.h / 100) ** 2); if (o.goal === 'keep' || o.goal === 'yoga') o.target = o.w; h = `<h1>${T`Цель по весу`}</h1><p class="mute">${T`Ориентир для твоего роста — около ${ideal} кг (ИМТ 24). Можно поставить свою цель.`}</p><div class="card"><div class="row" style="flex-wrap:wrap"><span class="lbl">${T`Хочу весить`}</span><span class="row" style="gap:6px"><button class="chip" data-act="obstep" data-k="target" data-v="-1" aria-label="${T`Меньше`}" style="width:40px;justify-content:center;padding:0">−</button><span class="big num" id="ob-target" style="min-width:3.4em;text-align:center">${T`${o.target} кг`}</span><button class="chip" data-act="obstep" data-k="target" data-v="1" aria-label="${T`Больше`}" style="width:40px;justify-content:center;padding:0">+</button></span></div><input type="range" min="40" max="250" value="${o.target}" data-ob="target" data-u=" ${T('кг')}" style="accent-color:var(--acc);padding:0;border:0;background:none" aria-label="${T`Целевой вес`}"></div><div id="obchk">${o.goal === 'keep' || o.goal === 'yoga' ? '' : chkHtml(goalCheck(o.goal, o.w, o.h, o.target), 'obfix')}</div>${o.w / ((o.h / 100) ** 2) >= 35 ? `<div class="card warnbox"><b>${T`Совет перед стартом`}</b><p class="small" style="margin:6px 0 0">${T`При большом весе начни с консультации врача — особенно если есть давление, проблемы с сердцем или суставами. План будет без прыжков и с мягким стартом.`}</p></div>` : ''}`; }
    if (s === 3) h = `<h1>${T`Твой стиль`}</h1><p class="mute">${T`Выбери, что тебе ближе. Всё можно поменять потом в настройках.`}</p>${styleHtml(Object.assign({ cali: true, yoga: true, core: true, int: 'mid', warm: 'mid' }, o.sty || {}), 'obsty')}<h2 style="margin-top:18px">${T`Опыт и время`}</h2><h3>${T`Опыт тренировок`}</h3><div class="seg">${[['new', T('Новичок')], ['some', T('Немного')], ['exp', T('Опытный')]].map(([k, t]) => `<button class="${o.exp === k ? 'on' : ''}" data-act="obset" data-k="exp" data-v="${k}">${t}</button>`).join('')}</div><h3>${T`Тренировок в неделю`}</h3><div class="seg">${[2, 3, 4, 5].map(k => `<button class="${o.days === k ? 'on' : ''}" data-act="obset" data-k="days" data-v="${k}" data-n="1">${k}</button>`).join('')}</div><h3>${T`Минут на тренировку`}</h3><div class="seg">${[15, 25, 40].map(k => `<button class="${o.mins === k ? 'on' : ''}" data-act="obset" data-k="mins" data-v="${k}" data-n="1">${k}</button>`).join('')}</div>`;
    if (s === 4) h = `<h1>${T`Что есть дома?`}</h1><p class="mute">${T`Соберу тренировки только из того, что у тебя есть. Стул и пол есть у всех.`}</p><div class="gap">${D.INV.filter(i => i[0] !== 'chair').map(([k, t]) => `<button class="chip ${o.inv.includes(k) ? 'on' : ''}" data-act="obtog" data-k="inv" data-v="${k}">${t}</button>`).join('')}</div><p class="lbl" style="margin-top:12px">${T`Ничего нет — не страшно: будет калистеника с весом тела.`}</p>`;
    if (s === 5) h = `<h1>${T`Есть ограничения?`}</h1><p class="mute">${T`Уберу упражнения, которые могут навредить.`}</p><div class="gap">${LIMS.map(([k, t]) => `<button class="chip ${o.lim.includes(k) ? 'on' : ''}" data-act="obtog" data-k="lim" data-v="${k}">${t}</button>`).join('')}</div><h2 style="margin-top:18px">${T`Зачем ты начинаешь?`}</h2><p class="lbl">${T`Необязательно. В трудный день я напомню тебе твои же слова.`}</p><textarea data-ob="why" rows="3" placeholder="${T`Например: хочу играть с детьми и не уставать`}">${esc(o.why || '')}</textarea><div class="card" style="margin-top:16px"><p class="small" style="margin:0">${T`«Somi» — помощник, а не врач. При болях, травмах и хронических болезнях сначала посоветуйся со специалистом.`}</p></div>`;
    const skip = s === 0 ? `<button class="btn sec" data-act="obskip" style="width:100%;margin-top:10px">${T`Пропустить — просто таймер и упражнения`}</button><p class="lbl" style="text-align:center;margin-top:6px">${T`План можно собрать позже в настройках`}</p>` : '';
    const nav = `<div class="row" style="margin-top:18px;gap:10px">${s ? `<button class="btn sec" data-act="obprev" style="flex:1">${T`Назад`}</button>` : ''}<button class="btn" data-act="obnext" style="flex:2">${s === steps - 1 ? T('Собрать мой план') : T('Дальше')}</button></div>`;
    return head + h + nav + skip;
  }
  function finishOnb() {
    const o = ui.ob, lvl = { new: [0, 0, 1, 0, 0, 0], some: [1, 1, 2, 1, 3, 1], exp: [3, 2, 3, 2, 6, 3] }[o.exp];
    S.prof = { name: o.name.trim(), goal: o.goal === 'yoga' ? 'keep' : o.goal, focus: o.goal === 'yoga' ? 'yoga' : null, sex: o.sex, age: +o.age, h: +o.h, w: +o.w, target: +o.target, exp: o.exp, days: +o.days, mins: +o.mins, inv: o.inv.slice(), lim: o.lim.slice(), why: (o.why || '').trim(), sty: Object.assign({ cali: true, yoga: true, core: true, int: 'mid', warm: 'mid' }, o.sty || {}) };
    const lv0 = S.lv || {}, nl = { legs: lvl[0], hinge: lvl[1], push: lvl[2], pull: lvl[3], core: lvl[4], stab: lvl[5], open: lvl[5], breathc: 0, arms: 0, cardio: 0 };
    S.lv = {}; Object.keys(nl).forEach(k => S.lv[k] = Math.max(nl[k], lv0[k] || 0)); Object.keys(lv0).forEach(k => { if (S.lv[k] == null) S.lv[k] = lv0[k]; });
    if (S.prof.w / ((S.prof.h / 100) ** 2) >= 32) { S.lv.legs = 0; S.lv.push = Math.min(S.lv.push, 1); }
    S.wt = (S.wt || []).filter(x => x.d !== dk()).concat([{ d: dk(), w: S.prof.w }]); S.chStart = S.chStart || dk(); ui.ob = null; ui.obStep = 0; save();
    location.hash = 'today';
  }

  /* ---------- сегодня ---------- */
  function vToday() {
    const p = S.prof, now = new Date(), hr = now.getHours(), fc = forecast(), t = targets(), sf = sumFood(dk()), wat = S.water[dk()] || 0;
    const greet = (hr < 5 ? T('Доброй ночи') : hr < 12 ? T('Доброе утро') : hr < 18 ? T('Добрый день') : T('Добрый вечер')) + (p.name ? ', ' + esc(p.name) : '');
    const si = streakInfo(), tday = isTrainDay(), did = histOn(dk()).some(h => counted(h) && !h.mini), w = buildWorkout(dayIdx());
    const xp = xpTotal(), L = lvlOf(xp), xpT = xpOn(dk()), dg = S.set.dgoal, sup = support(si), th = D.THOUGHTS[Math.floor(pd(dk()) / 864e5) % D.THOUGHTS.length];
    const goalT = p.focus === 'yoga' ? T('йога и гибкость') : { cut: T('похудеть'), keep: T('подтянуться'), bulk: T('набрать массу') }[p.goal];
    const chDay = S.chStart ? Math.floor((pd(dk()) - pd(S.chStart)) / 864e5) + 1 : 1;
    const chDone = Array.from({ length: 30 }, (_, i) => S.chStart && workedOn(dk(addDays(pd(S.chStart), i))));
    const nextL = D.LESSONS.find(l => !S.lessons.includes(l.id));
    let h = `<div class="row" style="margin:2px 0 12px"><div><div class="lbl">${WD[now.getDay()]}, ${fd(now)}</div><h1 style="font-size:22px">${greet}!</h1></div><button class="chip" data-act="go" data-v="settings" aria-label="${T`Настройки`}" style="width:44px;height:44px;justify-content:center;padding:0;font-size:18px">⚙</button></div>`;
    const prog = fc.done ? 100 : clamp(Math.abs(curW() - fc.s.from) / (Math.abs(fc.s.to - fc.s.from) || 1) * 100, 3, 100);
    if (S.skipOnb) { const dtt = dayTitle(); h += `<div class="card dark"><div class="lbl">${T`Свободный режим`}</div><div class="row" style="margin:6px 0;flex-wrap:wrap"><span class="big num">${dtt.n} ${pl(dtt.n, T('день'), T('дня'), T('дней'))}</span><span class="chip" style="background:transparent;color:inherit;border-color:color-mix(in srgb,currentColor 30%,transparent);font-size:12px;min-height:30px">${si.n ? `${FLAME} ${T`${si.n} ${pl(si.n, T('день'), T('дня'), T('дней'))} подряд`}` : T('Серия: начни сегодня')}</span></div><div class="lbl" style="margin-top:4px">${T`Хочешь план под цель и питание?`} <a href="#settings" style="color:inherit;text-decoration:underline">${T`Собрать план`}</a></div></div>`; } else
    if (p.focus === 'yoga') { const ys = stageOf(DIRS.find(d => d[0] === 'yoga')), dtt = dayTitle(); h += `<div class="card dark"><div class="lbl">${T`Цель: ${goalT}`}</div><div class="row" style="margin:6px 0;flex-wrap:wrap"><span class="big num">${ys.v} ${pl(ys.v, T('практика'), T('практики'), T('практик'))}</span><span class="chip" style="background:transparent;color:inherit;border-color:color-mix(in srgb,currentColor 30%,transparent);font-size:12px;min-height:30px">${si.n ? `${FLAME} ${T`${si.n} ${pl(si.n, T('день'), T('дня'), T('дней'))} подряд`}` : T('Серия: начни сегодня')}</span></div><div class="bar"><i style="width:${Math.max(3, Math.min(100, Math.round((ys.v - ys.prev) / ((ys.next - ys.prev) || 1) * 100)))}%"></i></div><div class="lbl" style="margin-top:8px">${ys.name || T('Начало пути')} · ${T`до «${ys.nextName}»: ещё ${Math.max(0, ys.next - ys.v)}`}${dtt.cur ? ` · ${esc(T(dtt.cur[1]))}` : ''}</div></div>`; } else
    h += `<div class="card dark"><div class="lbl">${T`Цель: ${goalT} · этап ${fc.i + 1} из ${fc.st.length} «${esc(fc.s.n)}»`}</div><div class="row" style="margin:6px 0;flex-wrap:wrap"><span class="big num">${T`${R1(curW())} → ${fc.done ? R1(curW()) : R1(fc.s.to)} кг`}</span><span class="chip" style="background:transparent;color:inherit;border-color:color-mix(in srgb,currentColor 30%,transparent);font-size:12px;min-height:30px">${si.n ? `${FLAME} ${T`${si.n} ${pl(si.n, T('день'), T('дня'), T('дней'))} подряд`}` : T('Серия: начни сегодня')}</span></div><div class="bar"><i style="width:${prog}%"></i></div><div class="lbl" style="margin-top:8px">${fc.done ? esc(fc.s.d) : `${T`Прогноз этапа: ${fd(fc.a)} — ${fd(fc.b)}`}`} · ${(() => { const dt = dayTitle(); return dt.cur ? `${esc(T(dt.cur[1]))} · ${dt.n} ${pl(dt.n, T('день'), T('дня'), T('дней'))}` : T`Уровень ${L} · ${xp} XP`; })()}</div></div>`;
    if (sup) h += `<div class="card okbox"><b>${esc(sup[0])}</b><p class="small" style="margin:4px 0 0">${esc(sup[1])}</p></div>`;
    if (p.why && !si.today) h += `<div class="card" style="border-left:4px solid var(--acc)"><div class="lbl">${T`Твоё «зачем»`}</div><p style="margin:4px 0 0;font-size:16px">«${esc(p.why)}»</p></div>`;
    if (W && !W.done) h += `<div class="card" style="border-color:var(--acc)"><div class="lbl">${T`Незаконченная тренировка`}</div><h3>${esc(W.name)}</h3><div class="row" style="gap:8px;margin-top:8px"><button class="btn" data-act="go" data-v="player" style="flex:2">${T`Продолжить`}</button><button class="btn sec" data-act="wdrop" style="flex:1">${T`Сбросить`}</button></div></div>`;
    const miniB = si.today ? '' : `<button class="btn sec" data-act="mini" style="margin-top:8px">${T`Нет сил? 2 минуты`}</button>`;
    const DL = [T('Готов? Пара подходов — и день сделан.'), T('Хей, как ты сегодня? Начнём с малого.'), T('А слабо сегодня без пропусков?'), T('Тело ждёт. Пять минут — уже победа.'), T('Сегодня просто приходим и делаем. Остальное потом.'), T('Как спалось? Если тяжело — выбери 2 минуты, это тоже считается.'), T('Один шаг сегодня лучше идеального плана на завтра.')];
    h += `<h2 style="margin:16px 0 2px">${T`Сегодня`}</h2><p class="lbl" style="margin:0 0 8px">${DL[Math.floor(pd(dk()) / 864e5) % DL.length]}</p>`;
    const SY = mySty(), yId = hr < 15 ? 'morning' : 'evening';
    if (!SY.cali && !did) h += `<div class="card"><div class="lbl">${T`Практика дня`}</div><h3 style="font-size:18px">${hr < 15 ? T('Йога · утро') : T('Йога · вечер')}</h3><p class="small" style="margin:4px 0 10px">${T`Короткий комплекс с намерением в начале и благодарностью в конце.`}</p><div class="row" style="gap:8px">${SY.yoga ? `<button class="btn" data-act="yoga" data-v="${yId}" style="flex:1">${T`Начать йогу`}</button>` : ''}${SY.core ? `<button class="btn ${SY.yoga ? 'sec' : ''}" data-act="start" data-v="9" style="flex:1">${T`Корпус · 10 мин`}</button>` : ''}</div>${miniB}</div>`;
    else if (did) h += `<div class="card okbox"><b>${T`Тренировка сегодня сделана ✓`}</b><p class="small" style="margin:4px 0 0">${(S.grat || {})[dk()] ? `${T`Ты благодарен телу:`} «${esc(S.grat[dk()])}»` : T('Отличная работа. Восстанавливайся: белок, вода и сон.')}</p></div>`;
    else if (tday) h += `<div class="card"><div class="lbl">${T`Тренировка дня · ~${w.est} мин`}</div><h3 style="font-size:18px">${esc(w.name)}</h3><div class="lbl">${w.items.length} ${pl(w.items.length, T('упражнение'), T('упражнения'), T('упражнений'))} · ${p.inv.length ? T('с инвентарём') : T('без инвентаря')}</div><div class="grid3" style="margin:10px 0">${w.items.slice(0, 3).map(it => `<button class="thumb" data-act="go" data-v="ex-${it.id}">${exFig(it.id, 'b')}</button>`).join('')}</div><button class="btn" data-act="start" data-v="${dayIdx()}">${T`Начать тренировку`}</button>${miniB}</div>`;
    else h += `<div class="card"><div class="lbl">${T`День восстановления`}</div><h3>${T`Йога и мягкое движение`}</h3><p class="small" style="margin:4px 0 10px">${T`Мышцы растут именно сейчас. Подойдут дыхание, растяжка или прогулка 30 минут.`}</p><div class="row" style="gap:8px">${SY.yoga ? `<button class="btn" data-act="yoga" data-v="${yId}" style="flex:1">${hr < 15 ? T('Йога · утро') : T('Йога · вечер')}</button>` : `<button class="btn" data-act="go" data-v="breath" style="flex:1">${T`Дыхание`}</button>`}${SY.core ? `<button class="btn sec" data-act="start" data-v="9" style="flex:1">${T`Корпус · 10 мин`}</button>` : ''}</div>${miniB}</div>`;
    if (!S.skipOnb) h += `<h2 style="margin:16px 0 8px">${T`Ешь`}</h2><div class="card"><div class="row">${ring(sf.k, t.k, 'var(--ink)', T('ккал'))}${ring(sf.p, t.p, 'var(--acc)', T('белок'), T(' г'))}${ring(wat, t.water, 'var(--rest)', T('вода'), T(' мл'))}</div><div class="row" style="gap:8px;margin-top:10px"><button class="btn sec" data-act="water" data-v="250" style="min-height:42px;flex:1">${T`+ стакан воды`}</button><button class="btn" data-act="go" data-v="food" style="min-height:42px;flex:1">${T`Добавить еду`}</button></div></div>`;
    h += `${(() => { const pr = D.YPHILO.filter(x => x.k !== 'intro'), y = pr[Math.floor(pd(dk()) / 6048e5) % pr.length]; return `<button class="card onbg" data-act="go" data-v="philo" style="width:100%;text-align:left"><div class="lbl">${T`Принцип недели`}</div><b style="font-size:17px">${esc(T(y.n))}</b><p style="margin:4px 0 0;line-height:1.45">${T`Практика:`} ${esc(T(y.do))}</p></button>`; })()}`;
    h += `<div class="gap" style="margin-bottom:12px">${[['breath', T('Дыхание')], ['philo', T('Знания')], ['timer', T('Таймер')]].map(([r, t]) => `<button class="chip" data-act="go" data-v="${r}">${t}</button>`).join('')}</div>`;
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    if (!standalone && !S.set.hideInstall) { const ios = /iPhone|iPad|iPod/.test(navigator.userAgent); h += `<div class="card"><div class="row" style="align-items:flex-start"><b>${T`Установи «Somi» на экран`}</b><button class="chip" data-act="hideinst" aria-label="${T`Скрыть`}" style="width:40px;height:40px;justify-content:center;padding:0">✕</button></div><p class="small" style="margin:6px 0 0">${T`${ios ? T('Открой эту страницу в Safari → кнопка «Поделиться» → «На экран Домой».') : T('Открой эту страницу в Chrome → меню ⋮ → «Установить приложение» или «Добавить на главный экран».')} Так приложение работает на весь экран и без интернета.`}</p></div>`; }
    return h;
  }

  /* ---------- тренировки ---------- */
  function vTrain() {
    const dd = trainDays(), now = new Date();
    const week = Array.from({ length: 7 }, (_, i) => addDays(now, i - ((now.getDay() + 6) % 7)));
    let h = `<h1 style="margin-top:4px">${T`Тренировки`}</h1><div class="card"><div class="lbl">${T`Неделя`}</div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-top:8px;text-align:center">${week.map(d => { const k = dk(d), tr = dd.includes(d.getDay()), done = workedOn(k), td = k === dk(); return `<div><div class="lbl">${WDS[d.getDay()]}</div><div style="margin:4px auto 0;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:13px;background:${done ? 'var(--accd)' : tr ? 'var(--soft)' : 'transparent'};color:${done ? '#fff' : 'inherit'};border:${td ? '2px solid var(--ink)' : '0'}">${d.getDate()}</div></div>`; }).join('')}</div></div>`;
    const SY = mySty(), idxs = SY.cali ? [0, 1] : [];
    idxs.forEach(i => {
      const w = buildWorkout(i);
      h += `<div class="card"><div class="row"><div><div class="lbl">${T`Моя программа · ~${w.est} мин`}</div><h3 style="margin:2px 0">${esc(w.name)}</h3></div><button class="chip on" data-act="start" data-v="${i}">${T`Начать`}</button></div><div class="list">${w.items.map(it => { const e = D.EX[it.id], lad = ladder(it.slot), pos = lad.indexOf(it.id); return `<button class="row" data-act="go" data-v="ex-${it.id}" style="width:100%;text-align:left"><div class="thumb" style="width:74px;flex:none">${exFig(it.id, 'b')}</div><div style="flex:1"><b>${esc(e.n)}</b><div class="lbl">${it.sets} × ${it.sec ? it.sec + T(' с') : it.lo + '–' + it.hi}${pos >= 0 && lad.length > 1 ? ` ${T`· ступень ${pos + 1} из ${lad.length}`}` : ''}</div></div><span class="mute">›</span></button>`; }).join('')}</div></div>`;
    });
    if (SY.yoga) h += `<button class="card row" data-act="go" data-v="yoga" style="width:100%;text-align:left;border-left:4px solid var(--acc)"><div><div class="lbl">${T`6 комплексов · 3 медитации`}</div><h3 style="margin:2px 0">${T`Йога`}</h3><div class="lbl">${T`Утро, вечер, спина, бёдра, после тренировки, на стуле`}</div></div><span class="chip on">${T`Открыть`}</span></button>`;
    if (SY.core) { const c = buildCore(); h += `<div class="card"><div class="row"><div><div class="lbl">${T`Корпус и стабилизаторы · ~${c.est} мин`}</div><h3 style="margin:2px 0">${T`Корпус`}</h3></div><button class="chip on" data-act="start" data-v="9">${T`Начать`}</button></div><p class="small" style="margin:4px 0 8px">${T`Пресс, глубокий «корсет», таз и раскрытие груди. Хорошо в день отдыха или после тренировки.`}</p><div class="grid3">${c.items.slice(0, 3).map(it => `<button class="thumb" data-act="go" data-v="ex-${it.id}">${exFig(it.id, 'b')}</button>`).join('')}</div></div>`; }
    h += `<div class="grid2" style="margin-bottom:12px"><button class="tile" data-act="go" data-v="timer"><b>${T`Интервальный таймер`}</b><span class="lbl">${T`Табата, HIIT, EMOM, свой`}</span></button><button class="tile" data-act="go" data-v="breath"><b>${T`Дыхание`}</b><span class="lbl">${T`4 практики с таймером`}</span></button></div>`;
    const hist = S.hist.slice(-8).reverse();
    h += `<div class="card"><h3>${T`История`}</h3>${hist.length ? `<div class="list">${hist.map(x => `<div class="row"><div><b>${esc(T(x.name))}</b><div class="lbl">${T`${fd(new Date(x.t))} · ${x.dur} мин · ${x.sets} подходов`}</div></div><span class="tag">${{ hard: T('тяжело'), ok: T('норм'), easy: T('легко') }[x.feel] || '—'}</span></div>`).join('')}</div>` : `<div class="empty">${T`Здесь появятся твои тренировки`}</div>`}</div>`;
    return h;
  }

  function vYoga() {
    const card = y => `<div class="card"><div class="row"><div><div class="lbl">${T`~${Math.round(y.seq.reduce((a, x) => a + x[1], 0) / 60)} мин`}</div><h3 style="margin:2px 0">${esc(T(y.n))}</h3><div class="lbl">${esc(T(y.d))}</div></div><button class="chip on" data-act="yoga" data-v="${y.id}">${T`Начать`}</button></div></div>`;
    const fl = (S.flex || []).slice(-4);
    let h = `${back('train', T('Тренировки'))}<h1>${T`Йога`}</h1><p class="mute" style="margin-top:0">${T`Короткие комплексы с голосом и таймером. Каждый начинается с намерения и заканчивается благодарностью телу.`}</p>`;
    h += D.YOGA.map(card).join('');
    h += `<h2 style="margin-top:16px">${T`Медитации`}</h2>` + D.MED.map(card).join('');
    h += `<h2 style="margin-top:16px">${T`Проверка гибкости`}</h2><div class="card"><p class="small" style="margin:0 0 8px">${T`Раз в месяц: сядь, ноги прямые, тянись к стопам. Запиши, сколько сантиметров от пальцев рук до пальцев ног (дотянулся дальше стоп — с минусом).`}</p><div class="row" style="gap:8px"><input id="flexIn" type="number" inputmode="decimal" placeholder="${T`см`}" style="flex:1"><button class="btn" data-act="flexsave" style="flex:1;min-height:44px">${T`Записать`}</button></div>${fl.length ? `<div class="list" style="margin-top:8px">${fl.map(f => `<div class="row"><span class="lbl">${fd(pd(f.d))}</span><b class="num">${f.v} ${T('см')}</b></div>`).join('')}</div>` : ''}</div>`;
    { const bl = (S.bal || []).slice(-4); h += `<h2 style="margin-top:16px">${T`Проверка баланса`}</h2><div class="card"><p class="small" style="margin:0 0 8px">${T`Раз в месяц: встань на одну ногу у стены или стула и засеки, сколько секунд держишь равновесие.`}</p><div class="row" style="gap:8px"><input id="balIn" type="number" inputmode="numeric" placeholder="${T`секунд`}" style="flex:1"><button class="btn" data-act="balsave" style="flex:1;min-height:44px">${T`Записать`}</button></div>${bl.length ? `<div class="list" style="margin-top:8px">${bl.map(f => `<div class="row"><span class="lbl">${fd(pd(f.d))}</span><b class="num">${f.v} ${T('с')}</b></div>`).join('')}</div>` : ''}</div>`; }
    h += `<button class="card row" data-act="go" data-v="philo" style="width:100%;text-align:left"><div><div class="lbl">${T`Принципы и уроки`}</div><b>${T`Знания`}</b></div><span class="chip">${T`Читать`}</span></button>`;
    return h;
  }


  function demoFill() {
    const now = Date.now(), day = 864e5; S.hist = []; S.breath = []; S.grat = {}; let k = 0;
    for (let i = 119; i >= 0; i--) {
      if (i > 2 && i % 6 === 0) continue; const t = now - i * day - 3600e3; k++;
      if (k % 3 === 1) S.hist.push({ t, name: k % 2 ? 'Всё тело · А' : 'Всё тело · Б', dur: 30, sets: 18, ex: [{ id: 'plank', sets: [60 + Math.min(120, k), 70 + Math.min(110, k)] }, { id: 'pushup', sets: [10, 12, 12] }], load: {}, feel: 'ok', ok: true });
      else if (k % 3 === 2) S.hist.push({ t, mini: true, yoga: true, name: k % 2 ? 'Утро: проснуться' : 'Вечер: перед сном', dur: 8, sets: 0, ex: [], load: {}, ok: true });
      else if (k % 6 === 0) S.hist.push({ t, name: 'Корпус', dur: 11, sets: 10, ex: [{ id: 'plank', sets: [90] }], load: {}, feel: 'ok', ok: true });
      else S.breath.push({ t, id: 'box', min: 4, h: [] });
      if (k % 2) S.grat[dk(new Date(t))] = ['Ноги выдержали все подходы', 'Спина стала свободнее', 'Спокойно дышал всю практику', 'Сделал планку дольше, чем вчера'][k % 4];
    }
    S.lessons = D.LESSONS.map(l => l.id); S.kn = {}; D.STORIES.slice(0, 9).forEach((x, i) => { S.kn['s' + i] = 1; }); S.quiz = { l1: 1, l2: 1, l3: 1, l4: 1, k1: 1, k5: 1, k9: 1 }; S.rvp = 380;
    S.flex = [{ d: dk(new Date(now - 90 * day)), v: 14 }, { d: dk(new Date(now - 60 * day)), v: 9 }, { d: dk(new Date(now - 30 * day)), v: 5 }];
    S.bal = [{ d: dk(new Date(now - 60 * day)), v: 35 }, { d: dk(new Date(now - 20 * day)), v: 70 }];
    S.rw = {}; save(); rewardsCheck(false); go('prog'); render();
  }

  /* ---------- плеер тренировки ---------- */
  let W = null;
  function startWorkout(idx) {
    const w = buildWorkout(idx), seq = [];
    w.warm.forEach((x, i) => seq.push({ k: 'warm', id: x.id, sec: x.sec, n: i + 1, of: w.warm.length }));
    /* круговой формат: каждое упражнение по разу за круг, повтор — только в следующем круге */
    const rounds = Math.max(...w.items.map(it => it.sets)), roundRest = Math.max(...w.items.map(it => it.rest));
    for (let r = 1; r <= rounds; r++) {
      const inR = w.items.map((it, ii) => [it, ii]).filter(([it]) => it.sets >= r);
      inR.forEach(([it, ii], j) => { seq.push({ k: 'ex', id: it.id, slot: it.slot, set: r, sets: rounds, lo: it.lo, hi: it.hi, sec: it.sec, ex: ii + 1, of: w.items.length, round: 1 }); seq.push({ k: 'rest', sec: j === inR.length - 1 ? roundRest : 12, short: j < inR.length - 1 }); });
    }
    if (seq[seq.length - 1].k === 'rest') seq.pop();
    w.cool.forEach((x, i) => seq.push({ k: 'cool', id: x.id, sec: x.sec, n: i + 1, of: w.cool.length }));
    W = { name: w.name, key: w.key, seq, i: 0, t0: Date.now(), log: {}, stage: 'show', reps: null, run: false, left: 0, end: 0, last: null, done: false, feel: null };
    beep(660, .05); prepStep(); saveW(); go('player');
  }
  function startMini() {
    const ids = ['march', avail('squat') && (S.lv.legs || 0) > 0 ? 'squat' : 'chairsquat', avail('kneepush') ? 'kneepush' : 'wallpush', 'plank'];
    const seq = ids.map((id, i) => ({ k: 'mini', id, sec: 30, n: i + 1, of: ids.length }));
    W = { mini: true, name: T('Мини-тренировка'), key: 'Мини-тренировка', seq, i: 0, t0: Date.now(), log: {}, stage: 'show', run: false, left: 0, end: 0, done: false, feel: 'ok' };
    beep(660, .05); prepStep(); saveW(); go('player');
  }
  function startYoga(id) {
    const y = D.YOGA.concat(D.MED).find(x => x.id === id); if (!y) return;
    const seq = y.seq.map(([pid, sec, tip], i) => ({ k: 'mini', id: pid, sec, tip: tip ? T(tip) : '', n: i + 1, of: y.seq.length }));
    const total = y.seq.reduce((a, x) => a + x[1], 0);
    W = { mini: true, yoga: true, med: id.startsWith('m-'), name: T(y.n), key: y.n, seq, i: 0, t0: Date.now(), log: {}, stage: 'show', run: false, left: 0, end: 0, done: false, feel: 'ok', need: Math.round(total * .6) };
    beep(520, .08); prepStep(); saveW(); go('player');
  }
  const WKEY = 'somi1w';
  function saveW() { try { if (W && !W.done) localStorage.setItem(WKEY, JSON.stringify(W)); else localStorage.removeItem(WKEY); } catch (e) { } }
  try { const w = JSON.parse(localStorage.getItem(WKEY)); if (w && Date.now() - w.t0 < 4 * 3600e3 && w.seq && w.i < w.seq.length) { W = w; if (W.run) { W.end = Date.now() + Math.max(0, W.left) * 1000; } } else localStorage.removeItem(WKEY); } catch (e) { }
  const cur = () => W.seq[W.i];
  function prepStep() {
    const s = cur(); W.stage = 'show'; W.run = false;
    if (s.k === 'warm' || s.k === 'cool' || s.k === 'mini') { W.left = s.sec; W.end = Date.now() + s.sec * 1000; W.run = true; say(s.tip ? (W.med ? s.tip : D.EX[s.id].n + '. ' + s.tip) : (s.k === 'warm' ? T('Разминка. ') : s.k === 'cool' ? T('Растяжка. ') : '') + D.EX[s.id].n); }
    else if (s.k === 'rest') { W.left = s.sec; W.end = Date.now() + s.sec * 1000; W.run = true; const nx = nextEx(); say(T('Отдых') + (nx ? T('. Дальше ') + D.EX[nx.id].n : '')); }
    else { const e = D.EX[s.id]; W.reps = W.last != null && W.lastId === s.id ? W.last : s.hi ? Math.round((s.lo + s.hi) / 2) : null; W.left = s.sec || 0; W.stepT = Date.now(); if (s.set === 1) say(e.n + '. ' + e.c[0]); }
  }
  const nextEx = () => W.seq.slice(W.i + 1).find(x => x.k === 'ex');
  function stepNext() { W.i++; if (W.i >= W.seq.length) { W.done = true; W.run = false; beep(1040, .3); say(T('Тренировка окончена. Отличная работа!')); } else { beep(W.seq[W.i].k === 'rest' ? 520 : 880, .15); prepStep(); } render(); }
  function logSet(v) {
    const s = cur(); W.last = v; W.lastId = s.id;
    if (!s.sec && v > 0) { const dt = (Date.now() - (W.stepT || 0)) / 1000; if (dt < Math.max(5, v * 1.2)) { W.fast = (W.fast || 0) + 1; toast(T`Подход не засчитан: ${v} повторов за ${Math.round(dt)} с — слишком быстро`); stepNext(); return; } }
    (W.log[s.id] = W.log[s.id] || []).push(v); stepNext();
  }
  const _stepNext = stepNext; stepNext = function () { _stepNext(); saveW(); };
  setInterval(() => {
    if (!W || !W.run || W.done) return;
    W.left = (W.end - Date.now()) / 1000; const sec = Math.ceil(W.left);
    if (sec !== W.lastSec) { W.lastSec = sec; if (sec <= 3 && sec > 0) beep(660, .06); if (route() === 'player') { const el = $('#cd'); if (el) el.textContent = mmss(W.left); const rg = $('#ringp'); if (rg) { const s = cur(); rg.setAttribute('stroke-dashoffset', (276.5 * (1 - W.left / (s.sec || 1))).toFixed(1)); } } }
    if (W.left <= 0) { const s = cur(); W.run = false; if (s.k === 'ex') logSet(s.sec); else stepNext(); }
  }, 200);
  function vPlayer() {
    if (!W) return `<div class="empty">${T`Тренировка не запущена`}</div><button class="btn" data-act="go" data-v="today">${T`На главную`}</button>`;
    if (W.done) return vSummary();
    const s = cur(), isEx = x => x.k === (W.mini ? 'mini' : 'ex'), total = W.seq.filter(isEx).length || 1, doneN = W.seq.slice(0, W.i).filter(isEx).length;
    let h = `<div class="row" style="margin:2px 0 8px"><button class="chip" data-act="quit">${T`✕ Выйти`}</button><div class="lbl">${W.mini ? `${esc(W.name)} · ${doneN}/${total}` : T`${esc(W.name)} · ${doneN} из ${total} подходов`}</div></div><div class="bar" style="margin-bottom:12px"><i style="width:${doneN / total * 100}%"></i></div>${W.quitAsk ? `<div class="card warnbox"><b>${T`Выйти из тренировки?`}</b><p class="small" style="margin:6px 0 10px">${T`Уже сделано подходов: ${doneN}. Их можно сохранить.`}</p><div class="gap"><button class="chip on" data-act="quitsave">${T`Сохранить и закончить`}</button><button class="chip" data-act="quitno">${T`Продолжить`}</button><button class="chip" data-act="quit">${T`Выйти без сохранения`}</button></div></div>` : ''}`;
    const ringT = col => `<svg width="104" height="104" viewBox="0 0 104 104" style="flex:none" aria-hidden="true"><circle cx="52" cy="52" r="44" fill="none" stroke="var(--soft)" stroke-width="9"/><circle id="ringp" cx="52" cy="52" r="44" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-dasharray="276.5" stroke-dashoffset="${(276.5 * (1 - W.left / (s.sec || 1))).toFixed(1)}" transform="rotate(-90 52 52)"/></svg>`;
    if (s.k === 'rest') {
      const nx = nextEx(), e = nx && D.EX[nx.id];
      h += `<div class="card" style="text-align:center;background:color-mix(in srgb,var(--rest) 9%,var(--card))"><div class="lbl">${s.short ? T('Переход') : T('Отдых после круга')}</div><div class="big num" id="cd" style="font-size:56px;margin:6px 0;color:var(--rest)">${mmss(W.left)}</div><div class="row" style="justify-content:center;gap:8px"><button class="chip" data-act="addrest">${T`+15 с`}</button><button class="chip on" data-act="skip">${T`Пропустить`}</button></div></div>`;
      if (e) h += `<div class="card"><div class="lbl">${T`Дальше · круг ${nx.set} из ${nx.sets}`}</div><h3>${esc(e.n)}</h3><div class="thumb">${exFig(nx.id)}</div><p class="small" style="margin:8px 0 0">${T`Совет: ${esc(e.c[0])}`}</p></div>`;
      return h;
    }
    const e = D.EX[s.id];
    const label = W.yoga ? T`Шаг ${s.n} из ${s.of}` : s.k === 'mini' ? T`Мини-тренировка ${s.n} из ${s.of}` : s.k === 'warm' ? `${T`Разминка ${s.n} из ${s.of}`}` : s.k === 'cool' ? `${T`Растяжка ${s.n} из ${s.of}`}` : `${T`Круг ${s.set} из ${s.sets} · упражнение ${s.ex} из ${s.of}`}`;
    h += `<div class="card" style="padding:10px"><div class="row"><div class="lbl">${label}</div><button class="chip" data-act="go" data-v="ex-${s.id}" style="min-height:40px;font-size:13px">${T`Техника`}</button></div><h2 style="margin:4px 0 6px">${esc(e.n)}</h2><div class="thumb">${exFig(s.id)}</div>${s.tip ? `<p style="margin:10px 2px 0;font-size:16px;line-height:1.45">${esc(s.tip)}</p>` : ''}${e.why && !s.tip && !W.yoga && s.k !== 'mini' ? `<p class="small" style="margin:8px 2px 0"><b>${T`Зачем:`}</b> ${esc(e.why)}</p>` : ''}${e.p && e.p[0] && D.MU[e.p[0]] ? `<p class="small" style="margin:4px 2px 0;color:var(--acct)"><b>${T`Почувствуй, как работают:`}</b> ${esc(D.MU[e.p[0]].n.toLowerCase())}</p>` : ''}<div class="row" style="justify-content:center;gap:14px;font-size:12px;color:var(--mute);margin-top:6px"><span><i style="display:inline-block;width:9px;height:9px;border-radius:9px;background:${P}"></i> ${T`основная`}</span><span><i style="display:inline-block;width:9px;height:9px;border-radius:9px;background:${SC}"></i> ${T`помогает`}</span></div></div>`;
    if (s.k !== 'ex' || s.sec) {
      const col = s.k === 'ex' ? 'var(--acc)' : 'var(--ok)';
      h += `<div class="row" style="gap:14px;margin-bottom:12px">${ringT(col)}<div><div class="big num" id="cd" style="font-size:40px">${mmss(W.left > 0 ? W.left : s.sec)}</div><div class="small">${esc(e.c[0])}</div></div></div>`;
      if (s.k === 'ex' && !W.run && W.left >= s.sec) h += `<button class="btn" data-act="tgo">${T`Старт · ${s.sec} с`}</button>`;
      else h += `<div class="row" style="gap:8px"><button class="btn sec" data-act="tpause">${W.run ? T('Пауза') : T('Продолжить')}</button><button class="btn sec" data-act="skip">${T`Дальше`}</button></div>`;
      return h;
    }
    if (W.stage === 'show') h += `<div class="card" style="text-align:center"><div class="lbl">${T`Цель`}</div><div class="big num" style="font-size:40px">${s.lo}–${s.hi}</div><div class="lbl">${T`повторов · последние 2–3 должны даваться тяжело`}</div><div class="gap" style="justify-content:center;margin-top:10px">${e.c.map(c => `<span class="tag">✓ ${esc(c)}</span>`).join('')}</div></div><button class="btn" data-act="setdone">${T`Сделал подход`}</button>`;
    else h += `<div class="card" style="text-align:center"><div class="lbl">${T`Сколько повторов получилось?`}</div><div class="stepper" style="margin:10px 0"><button data-act="rep" data-v="-1" aria-label="${T`Меньше`}">−</button><span class="v num">${W.reps}</span><button data-act="rep" data-v="1" aria-label="${T`Больше`}">+</button></div>${W.reps >= s.hi ? `<div class="lbl" style="color:var(--ok)">${T`Верхняя граница! Скоро предложу следующую ступень`}</div>` : ''}</div><button class="btn" data-act="logreps">${T`Сохранить`}</button>`;
    return h;
  }
  function vSummary() {
    const secs = (Date.now() - W.t0) / 1000;
    if (W.yoga) { const ok = secs >= W.need; return `<div style="text-align:center;padding-top:20px"><div class="big" style="font-size:32px">${ok ? T('Намасте') : T('Слишком быстро')}</div><p class="mute">${ok ? T('Практика засчитана — серия продлена.') : T('Шаги пролистаны слишком быстро — практика не засчитана.')}</p></div><div class="card"><h3>${T`За что ты сегодня благодарен своему телу?`}</h3><textarea data-grat="1" rows="2" placeholder="${T`Например: спина стала свободнее`}">${esc(W.grat || '')}</textarea></div><button class="btn" data-act="finish">${T`Сохранить`}</button>`; }
    if (W.mini) { const ok = secs >= 90; return `<div style="text-align:center;padding-top:20px"><div class="big" style="font-size:32px">${ok ? T('Готово!') : T('Слишком быстро')}</div><p class="mute">${ok ? T('Мини-тренировка засчитана — серия продлена. +20 XP') : T('Мини-тренировка длится 2 минуты. Пропущенные упражнения не засчитываются.')}</p></div>${selfieBtn()}<button class="btn" data-act="finish">${T`Сохранить`}</button>`; }
    const mins = Math.max(1, Math.round((Date.now() - W.t0) / 60000)), ids = Object.keys(W.log);
    const sets = ids.reduce((a, id) => a + W.log[id].length, 0), reps = ids.filter(id => D.EX[id].type === 'reps').reduce((a, id) => a + W.log[id].reduce((x, y) => x + y, 0), 0);
    const prs = ids.filter(id => { const best = bestOf(id); return D.EX[id].type === 'reps' && Math.max(...W.log[id]) > best && best > 0; });
    let h = `<div style="text-align:center;padding-top:20px"><div class="big" style="font-size:32px">${T`Готово!`}</div><p class="mute">${T`${mins} мин · ${sets} ${pl(sets, T('подход'), T('подхода'), T('подходов'))} · ${reps} ${pl(reps, T('повтор'), T('повтора'), T('повторов'))}`}</p></div>`;
    if (W.fast) h += `<div class="card warnbox"><b>${T`Не засчитано подходов: ${W.fast}`}</b><p class="small" style="margin:4px 0 0">${sets ? T('Они отмечены слишком быстро — меньше секунды на повтор. Делай повторы спокойно: приложение ценит честную работу.') : T('Ни один подход не засчитан — тренировка не пойдёт в серию и очки.')}</p></div>`;
    if (prs.length) h += `<div class="card okbox"><b>${T`Личные рекорды`}</b><div class="small">${prs.map(id => esc(D.EX[id].n) + ': ' + Math.max(...W.log[id])).join(' · ')}</div></div>`;
    h += `<div class="card"><h3>${T`Как прошло?`}</h3><p class="lbl">${T`От ответа зависит следующая тренировка`}</p><div class="row" style="gap:8px">${[['hard', T('Тяжело')], ['ok', T('Нормально')], ['easy', T('Легко')]].map(([k, t]) => `<button class="chip ${W.feel === k ? 'on' : ''}" data-act="feel" data-v="${k}" style="flex:1 1 0;justify-content:center;min-width:fit-content;padding:7px 8px">${t}</button>`).join('')}</div>${W.msg ? `<p class="small" style="margin:10px 0 0">${W.msg}</p>` : ''}</div>`;
    { const mus = [...new Set(ids.flatMap(id => D.EX[id].p || []))].filter(m => D.MU[m]).slice(0, 4); if (mus.length) h += `<div class="card"><h3>${T`Сегодня ты укрепил`}</h3>${mus.map(m => `<p class="small" style="margin:6px 0 0"><b>${esc(D.MU[m].n)}</b> — ${esc(D.MU[m].f.split('.')[0].replace(/ —.*/, ''))}.</p>`).join('')}</div>`; }
    h += `<div class="card"><h3>${T`За что ты сегодня благодарен своему телу?`}</h3><p class="lbl">${T`Необязательно. Одна строка — и со временем соберётся твой дневник благодарности.`}</p><textarea data-grat="1" rows="2" placeholder="${T`Например: ноги выдержали все подходы`}">${esc(W.grat || '')}</textarea></div>`;
    h += selfieBtn() + `<button class="btn" data-act="finish" ${W.feel || !sets ? '' : 'disabled'}>${T`Сохранить тренировку`}</button><p class="fab-note">${T`Мышцы появятся на карте восстановления`}</p>`;
    return h;
  }
  function bestOf(id) { let b = 0; S.hist.forEach(h => (h.ex || []).forEach(x => { if (x.id === id) b = Math.max(b, ...x.sets); })); return b; }
  function feelMsg(f) {
    const ups = [];
    Object.keys(W.log).forEach(id => {
      const e = D.EX[id], s = W.seq.find(x => x.k === 'ex' && x.id === id); if (!s || !s.slot || !D.LAD[s.slot]) return;
      if (e.type === 'reps') { const mn = Math.min(...W.log[id]); if ((mn >= s.hi && f !== 'hard') || (f === 'easy' && mn >= s.lo)) { const lad = ladder(s.slot), pos = lad.indexOf(id); if (pos >= 0 && pos < lad.length - 1) ups.push([s.slot, lad[pos + 1]]); } }
      else if (f === 'easy') ups.push([null, id, s.sec]);
    });
    return ups;
  }
  function downs() { if (W.feel !== 'hard') return []; const out = []; Object.keys(W.log).forEach(id => { const e = D.EX[id], s = W.seq.find(x => x.k === 'ex' && x.id === id); if (!s || !D.LAD[s.slot] || e.type !== 'reps') return; if (Math.min(...W.log[id]) < s.lo && ladder(s.slot).indexOf(id) > 0 && !out.includes(s.slot)) out.push(s.slot); }); return out; }
  function finishWorkout() {
    const secs = (Date.now() - W.t0) / 1000;
    if (W.mini) { if (W.grat && W.grat.trim()) { S.grat = S.grat || {}; S.grat[dk()] = W.grat.trim(); } S.hist.push({ t: Date.now(), tier: curTier(), mini: true, yoga: !!W.yoga, med: !!W.med, name: W.key, dur: Math.max(1, Math.round(secs / 60)), sets: 0, ex: [], load: {}, ok: secs >= (W.need || 90) }); S.hist = S.hist.slice(-300); save(); W = null; saveW(); award(); go('today'); return; }
    if (!Object.keys(W.log).length) W.feel = W.feel || 'ok';
    const ups = feelMsg(W.feel); ups.forEach(([sl, id, sec]) => { if (sl) S.lv[sl] = (S.lv[sl] || 0) + 1; else S.tsec[id] = Math.min(90, (sec || 30) + 5); });
    downs().forEach(sl => { S.lv[sl] = Math.max(0, clamp(S.lv[sl] || 0, 0, ladder(sl).length - 1) - 1); });
    const load = {}, ex = [];
    Object.keys(W.log).forEach(id => { const e = D.EX[id], n = W.log[id].length; (e.p || []).forEach(m => { load[m] = (load[m] || 0) + n * 1.2; }); (e.s || []).forEach(m => { load[m] = (load[m] || 0) + n * .5; }); ex.push({ id, sets: W.log[id] }); });
    const pr = ex.some(x => D.EX[x.id].type === 'reps' && bestOf(x.id) > 0 && Math.max(...x.sets) > bestOf(x.id));
    if (W.grat && W.grat.trim()) { S.grat = S.grat || {}; S.grat[dk()] = W.grat.trim(); }
    S.hist.push({ t: Date.now(), tier: curTier(), name: W.key || W.name, dur: Math.max(1, Math.round((Date.now() - W.t0) / 60000)), sets: ex.reduce((a, x) => a + x.sets.length, 0), ex, load, feel: W.feel, ok: ex.length > 0, pr, fast: W.fast || 0 });
    S.hist = S.hist.slice(-300); save(); W = null; saveW(); award(); go('today');
  }

  /* ---------- упражнение ---------- */
  function vEx(id) {
    const e = D.EX[id]; if (!e) return back('body') + `<div class="empty">${T`Упражнение не найдено`}</div>`;
    const slot = e.slot, lad = D.LAD[slot] ? ladder(slot) : [], pos = lad.indexOf(id), nd = needs(id), best = bestOf(id);
    let h = `<button class="back" data-act="hback">${T`← Назад`}</button><h1>${esc(e.n)}</h1><div style="margin:6px 0 10px">${e.p.map(m => `<span class="tag p">${D.MU[m].n}</span>`).join('')}${(e.s || []).map(m => `<span class="tag s">${D.MU[m].n}</span>`).join('')}</div>`;
    h += `<div class="card" style="padding:10px"><div class="thumb">${exFig(id)}</div></div>`;
    if (nd) h += `<div class="card warnbox small">${esc(nd)}</div>`;
    h += `<div class="card" style="border-color:var(--acc)"><h3>${T`Почему это работает`}</h3><p style="margin:0">${esc(e.why)}</p></div>`;
    h += `<div class="card"><h3>${T`Как выполнять`}</h3><ol style="margin:0;padding-left:20px">${e.st.map(x => `<li style="margin-bottom:6px">${esc(x)}</li>`).join('')}</ol></div>`;
    if (D.YT[id]) h += `<a class="btn sec" href="https://www.youtube.com/results?search_query=${encodeURIComponent(D.YT[id])}" target="_blank" rel="noopener" style="margin-bottom:12px;text-decoration:none"><svg width="22" height="16" viewBox="0 0 22 16" aria-hidden="true"><rect width="22" height="16" rx="4" fill="#ff0000"/><path d="M9 4.5v7l6-3.5z" fill="#fff"/></svg>${T`Видео-разбор на YouTube (англ.)`}</a>`;
    h += `<div class="grid2"><div class="card okbox"><h3 style="font-size:14px">${T`Держи в голове`}</h3>${e.c.map(c => `<div class="small">✓ ${esc(c)}</div>`).join('')}</div><div class="card warnbox"><h3 style="font-size:14px">${T`Частые ошибки`}</h3>${(e.mk.length ? e.mk : ['—']).map(c => `<div class="small">✕ ${esc(c)}</div>`).join('')}</div></div>`;
    if (lad.length > 1 && pos >= 0) h += `<div class="card"><h3>${T`Лестница сложности`}</h3><div class="list">${lad.map((x, i) => `<button class="row" data-act="go" data-v="ex-${x}" style="width:100%;text-align:left"><span><b style="color:${x === id ? 'var(--acc)' : 'inherit'}">${i + 1}. ${esc(D.EX[x].n)}</b>${x === pick(slot) ? ` <span class="tag p">${T`твоя ступень`}</span>` : ''}</span><span class="mute">›</span></button>`).join('')}</div></div>`;
    if (best) h += `<div class="card row"><span>${T`Твой рекорд`}</span><b class="num">${best} ${e.type === 'time' ? T('с') : T('повт.')}</b></div>`;
    (e.p || []).slice(0, 1).forEach(m => { const mu = D.MU[m]; h += `<div class="card"><div class="lbl">${T`Мышца`}</div><h3>${mu.n}</h3><p class="small" style="margin:0">${esc(mu.a)}</p></div>`; });
    return h;
  }

  /* ---------- тело ---------- */
  const SLOTS = [['legs', T('Ноги')], ['hinge', T('Ягодицы')], ['push', T('Грудь и плечи')], ['pull', T('Спина')], ['core', T('Пресс')], ['arms', T('Руки')], ['cardio', T('Кардио')], ['stretch', T('Растяжка')]];
  function vBody() {
    let h = `<h1 style="margin-top:4px">${T`Тело`}</h1><div class="seg">${[['map', T('Карта')], ['lib', T('Упражнения')], ['learn', T('Учёба')]].map(([k, t]) => `<button class="${ui.bseg === k ? 'on' : ''}" data-act="bseg" data-v="${k}">${t}</button>`).join('')}</div>`;
    if (ui.bseg === 'map') {
      const fa = fatigue(), m = D.MU[ui.mus], f = fa[ui.mus] || 0;
      const exs = D.E.filter(e => e.p.includes(ui.mus) && e.slot !== 'stretch' && e.slot !== 'warm').sort((a, b) => avail(b.id) - avail(a.id));
      const lastH = [...S.hist].reverse().find(x => x.load && x.load[ui.mus]);
      h += `<p class="lbl" style="margin-top:0">${T`Оранжевым — что ещё восстанавливается после тренировок за 3 дня. Нажми на мышцу.`}</p><div class="card" style="padding:8px">${bodyMap(id => id === ui.mus ? 'var(--ink)' : heat(fa[id] || 0))}<div class="row lbl" style="justify-content:space-around"><span>${T`Спереди`}</span><span>${T`Сзади`}</span></div></div>`;
      h += `<div class="card"><div class="row" style="flex-wrap:wrap;align-items:flex-start"><div><div class="lbl">${m.g}</div><h2 style="margin:0">${m.n}</h2></div><span class="tag ${f > .4 ? 'p' : ''}">${f > .05 ? T('восстановлена на ') + Math.round((1 - f) * 100) + '%' : T('свежая')}</span></div><p style="margin:8px 0">${esc(m.f)}</p><div class="lbl">${T`Углы и акценты`}</div><p class="small" style="margin:2px 0 8px">${esc(m.a)}</p><div class="lbl">${T`Частые ошибки`}</div><p class="small" style="margin:2px 0 8px">${esc(m.m)}</p>${lastH ? `<div class="lbl">${T`Последняя нагрузка: ${esc(T(lastH.name))}, ${fd(new Date(lastH.t))}`}</div>` : ''}<div class="gap" style="margin-top:10px">${exs.map(e => `<button class="chip" data-act="go" data-v="ex-${e.id}" style="${avail(e.id) ? '' : 'opacity:.5'}">${esc(e.n)}</button>`).join('')}</div></div>`;
    } else if (ui.bseg === 'lib') {
      h += `<div class="gap" style="margin-bottom:12px;overflow-x:auto;flex-wrap:nowrap;padding-bottom:4px">${SLOTS.map(([k, t]) => `<button class="chip ${ui.exf === k ? 'on' : ''}" data-act="exf" data-v="${k}" style="flex:none">${t}</button>`).join('')}</div>`;
      const list = D.E.filter(e => e.slot === ui.exf || (ui.exf === 'legs' && e.slot === 'calves'));
      const order = D.LAD[ui.exf] || [];
      list.sort((a, b) => (order.indexOf(a.id) + 99) % 99 - (order.indexOf(b.id) + 99) % 99);
      h += `<div class="card"><div class="list">${list.map(e => { const ok = avail(e.id), mine = D.LAD[e.slot] && pick(e.slot) === e.id; return `<button class="row" data-act="go" data-v="ex-${e.id}" style="width:100%;text-align:left;${ok ? '' : 'opacity:.55'}"><div class="thumb" style="width:72px;flex:none">${exFig(e.id, 'b')}</div><div style="flex:1"><b>${esc(e.n)}</b>${mine ? ` <span class="tag p">${T`твоя ступень`}</span>` : ''}<div class="lbl">${e.p.map(m => D.MU[m].n).join(', ')}${ok ? '' : ' · ' + esc(needs(e.id))}</div></div><span class="mute">›</span></button>`; }).join('')}</div></div>`;
    } else {
      h += `<button class="card row" data-act="go" data-v="philo" style="width:100%;text-align:left;border-color:var(--acc)"><div><div class="lbl">${T`Знания`}</div><b>${T`Философия работы с телом`}</b><div class="lbl">${T`${D.PHILO.length} коротких карточек`}</div></div><span class="mute">›</span></button>`;
      h += lessonList() + `<h2>${T`Базовые принципы`}</h2>${D.BASICS.map(([t, d]) => `<div class="card"><h3>${t}</h3><p class="small" style="margin:0">${d}</p></div>`).join('')}<p class="lbl">${T`Справочная информация, не медицинская рекомендация.`}</p>`;
    }
    return h;
  }
  function vPhilo() {
    return `${back('body', T('Тело'))}<h1>${T`Знания`}</h1><p class="mute" style="margin-top:0">${T`Короткие истории, принципы и уроки о теле, привычках и движении.`}</p>${(() => { const kd = DIRS.find(x => x[0] === 'know'), s = stageOf(kd), qs = reviewQs(), ans = (S.rv || {})[dk()] || {}; return `<div class="card row" style="gap:12px;align-items:center">${medal('know', s.i, 56, s.circ)}<div style="flex:1"><div class="lbl">${T`Очки знаний`}</div><b style="font-size:18px">${s.v} · ${s.name || T('Начало пути')}</b><div class="lbl">${T`до «${s.nextName}»: ещё ${s.next - s.v}`}</div></div></div><div class="card"><h3>${T`Повторение дня`}</h3><p class="lbl" style="margin-top:0">${T`5 вопросов каждый день. Верный ответ — +2 очка знаний. Так знания не забываются.`}</p>${qs.map(([id, qi, q], k) => { const a = ans[k]; return `<p style="margin:10px 0 6px"><b>${esc(T(q[0]))}</b></p><div style="display:grid;gap:6px">${q[1].map((o, oi) => `<button class="chip" data-act="rvq" data-v="${k}|${oi}|${q[2]}" ${a != null ? 'disabled' : ''} style="justify-content:flex-start;text-align:left;${a === oi || (a != null && oi === q[2]) ? `border-color:${oi === q[2] ? 'var(--ok)' : 'var(--acc)'};color:${oi === q[2] ? 'var(--ok)' : 'var(--acc)'}` : ''}">${a != null && oi === q[2] ? '✓ ' : a === oi ? '✕ ' : ''}${esc(T(o))}</button>`).join('')}</div>`; }).join('')}</div>`; })()}<h2 style="margin-top:8px">${T`Уроки`}</h2>${lessonList()}<h2 style="margin-top:16px">${T`Истории`}</h2>${D.STORIES.map((x, si) => `<details class="card"><summary data-act="story" data-v="s${si}" style="cursor:pointer;list-style:none"><h3 style="margin:0">${esc(T(x.n))}</h3><div class="lbl" style="margin-top:4px">${esc(T(x.l))}</div></summary><p style="margin:10px 0 0;line-height:1.55">${esc(T(x.t))}</p><p class="small" style="margin:8px 0 0;color:var(--acct)"><b>${T`Практика:`}</b> ${esc(T(x.do))}</p></details>`).join('')}<h2 style="margin-top:16px">${T`Люди и слова`}</h2>${D.PEOPLE.map((x, pi) => `<details class="card"><summary data-act="story" data-v="p${pi}" style="cursor:pointer;list-style:none"><h3 style="margin:0">${esc(T(x.n))}</h3><div class="lbl" style="margin-top:4px">${esc(T(x.l))}</div></summary><p style="margin:10px 0 0;line-height:1.55">${esc(T(x.t))}</p></details>`).join('')}<h2 style="margin-top:16px">${T`Принципы`}</h2>${D.YPHILO.map(y => `<div class="card"><div class="lbl">${{ intro: T('Основа'), yama: T('Принцип: отношение к себе и другим'), niyama: T('Принцип: забота о себе'), base: T('Практика') }[y.k]}</div><h3 style="margin-top:2px">${esc(T(y.n))}</h3><p style="margin:0;line-height:1.55">${esc(T(y.t))}</p><p class="small" style="margin:8px 0 0;color:var(--acct)"><b>${T`Практика на день:`}</b> ${esc(T(y.do))}</p></div>`).join('')}<h2 style="margin-top:16px">${T`Работа с телом`}</h2>${D.PHILO.map(([t, d], i) => `<div class="card"><div class="lbl">${i + 1} / ${D.PHILO.length}</div><h3 style="margin-top:2px">${esc(t)}</h3><p style="margin:0;line-height:1.55">${esc(d)}</p></div>`).join('')}`;
  }
  function vLesson(id) {
    const l = D.LESSONS.find(x => x.id === id); if (!l) return back('body') + `<div class="empty">${T`Урок не найден`}</div>`;
    const i = D.LESSONS.indexOf(l), nx = D.LESSONS[i + 1]; ui.bseg = 'learn';
    return `${back('philo', T('Знания'))}<div class="lbl">${T`Урок ${i + 1} из ${D.LESSONS.length} · ${l.min} мин`}</div><h1>${esc(T(l.n))}</h1>${l.b.map(p => `<p style="font-size:16px;line-height:1.6">${esc(T(p))}</p>`).join('')}${D.QUIZ[id] ? `<div class="card" style="margin-top:8px"><h3>${T`Проверь себя`}</h3>${D.QUIZ[id].map(([q, opts, ok], qi) => { const a = ((ui.qa || {})[id] || {})[qi]; return `<p style="margin:10px 0 6px"><b>${esc(T(q))}</b></p><div style="display:grid;gap:6px">${opts.map((o, oi) => `<button class="chip ${a === oi ? 'on' : ''}" data-act="quiz" data-v="${id}|${qi}|${oi}" style="justify-content:flex-start;text-align:left;${a === oi ? `border-color:${oi === ok ? 'var(--ok)' : 'var(--acc)'};color:${oi === ok ? 'var(--ok)' : 'var(--acc)'}` : ''}">${a === oi ? (oi === ok ? '✓ ' : '✕ ') : ''}${esc(T(o))}</button>`).join('')}</div>`; }).join('')}${(S.quiz || {})[id] ? `<p class="small" style="margin:10px 0 0;color:var(--ok)">${T`Знание закреплено ✓`}</p>` : ''}</div>` : ''}<button class="btn ${S.lessons.includes(id) ? 'sec' : ''}" data-act="lessondone" data-v="${id}">${S.lessons.includes(id) ? T('Прочитано ✓') : T('Прочитал')}</button>${nx ? `<button class="btn sec" data-act="go" data-v="lesson-${nx.id}" style="margin-top:10px">${T`Следующий: ${esc(nx.n)}`}</button>` : ''}`;
  }

  /* ---------- питание ---------- */
  const MEALS = ['Завтрак', 'Обед', 'Ужин', 'Перекус'];
  const allFoods = () => D.F.concat(S.custom);
  function vFood() {
    const d = ui.fd, t = targets(), sf = sumFood(d), wat = S.water[d] || 0, list = dayFood(d), isT = d === dk();
    const left = { k: t.k - sf.k, p: t.p - sf.p };
    let h = `<div class="row" style="margin-top:4px"><h1 style="margin:0">${T`Питание`}</h1><button class="chip" data-act="go" data-v="shop">${T`Покупки${S.shop.filter(x => !x.done).length ? ' · ' + S.shop.filter(x => !x.done).length : ''}`}</button></div><div class="row" style="margin:10px 0"><button class="chip" data-act="fday" data-v="-1" aria-label="${T`Предыдущий день`}">←</button><b>${isT ? T('Сегодня') : fd(pd(d))}</b><button class="chip" data-act="fday" data-v="1" aria-label="${T`Следующий день`}">→</button></div>`;
    h += `<div class="card"><div class="row">${ring(sf.k, t.k, 'var(--ink)', T('ккал'))}${ring(sf.p, t.p, 'var(--acc)', T('белки'), T(' г'))}${ring(sf.f, t.f, 'var(--warn)', T('жиры'), T(' г'))}${ring(sf.c, t.c, 'var(--rest)', T('углев.'), T(' г'))}</div><p class="small" style="margin:10px 0 0">${left.k > 50 ? `${T`Осталось`} <b class="num">${T`${rnd(left.k)} ккал`}</b> ${T`и`} <b class="num">${T`${Math.max(0, rnd(left.p))} г белка`}</b>.` : left.k > -150 ? T('Норма на сегодня выполнена.') : `${T`Сегодня на ${rnd(-left.k)} ккал больше нормы — это нормально, главное — неделя в целом.`}`}</p></div>`;
    h += `<div class="card"><div class="row"><div><b>${T`Вода`}</b><div class="lbl num">${T`${wat} из ${t.water} мл`}</div></div><div class="gap"><button class="chip" data-act="water" data-v="-250">−</button><button class="chip on" data-act="water" data-v="250">${T`+ 250 мл`}</button></div></div><div class="bar" style="margin-top:8px"><i style="width:${Math.min(100, wat / t.water * 100)}%;background:var(--rest)"></i></div></div>`;
    h += `<div class="card"><h3>${T`Добавить еду`}</h3><div class="seg">${MEALS.map(m => `<button class="${ui.meal === m ? 'on' : ''}" data-act="meal" data-v="${m}">${T(m)}</button>`).join('')}</div><input id="fq" placeholder="${T`Поиск: гречка, творог, курица…`}" value="${esc(ui.q)}" autocomplete="off" aria-label="${T`Поиск продукта`}"><div id="fres">${foodRes()}</div></div>`;
    const grp = MEALS.map(m => [m, list.map((x, i) => [x, i]).filter(([x]) => x.m === m)]).filter(([, a]) => a.length);
    h += `<div class="card"><h3>${T`Дневник`}</h3>${grp.length ? grp.map(([m, a]) => `<div class="lbl" style="margin-top:8px;font-weight:700">${T`${T(m)} · ${rnd(a.reduce((s, [x]) => s + x.k, 0))} ккал`}</div><div class="list">${a.map(([x, i]) => `<div class="row"><span style="flex:1">${esc(x.n)}<div class="lbl num">${T`${x.g ? x.g + T(' г · ') : ''}${rnd(x.k)} ккал · Б ${R1(x.p)} · Ж ${R1(x.f)} · У ${R1(x.c)}`}</div></span><button class="chip" data-act="fdel" data-v="${i}" aria-label="${T`Удалить`}" style="min-height:34px">✕</button></div>`).join('')}</div>`).join('') : `<div class="empty">${T`Пока пусто. Найди продукт выше или выбери рецепт.`}</div>`}</div>`;
    const tags = [['all', T('Все')], ['protein', T('Белок')], ['quick', T('Быстро')], [S.prof.goal === 'bulk' ? 'bulk' : 'cut', S.prof.goal === 'bulk' ? T('На массу') : T('На сушку')], ['veg', T('Без мяса')], ['halal', T('Халяль')]];
    const rs = allR().filter(r => ui.rf === 'all' || r.tags.includes(ui.rf)).map(r => ({ r, m: rMac(r) })).sort((a, b) => b.m.p / b.m.k - a.m.p / a.m.k);
    h += `<div class="row" style="margin-top:6px"><h2 style="margin:0">${T`Рецепты`}</h2><button class="chip on" data-act="go" data-v="rnew">${T`+ Свой рецепт`}</button></div><div style="height:8px"></div><div class="gap" style="margin-bottom:10px;overflow-x:auto;flex-wrap:nowrap;padding-bottom:4px">${tags.map(([k, t]) => `<button class="chip ${ui.rf === k ? 'on' : ''}" data-act="rf" data-v="${k}" style="flex:none">${t}</button>`).join('')}</div>${rs.map(({ r, m }) => `<button class="card row" data-act="go" data-v="recipe-${r.id}" style="width:100%;text-align:left;gap:12px"><div style="width:54px;height:54px;flex:none;border-radius:14px;background:color-mix(in srgb,var(--acc) 14%,var(--card));display:grid;place-items:center;font:700 13px Unbounded,Onest,sans-serif">${T`${rnd(m.p)}г`}</div><div style="flex:1"><b>${esc(r.n)}</b><div class="lbl num">${T`${rnd(m.k)} ккал · Б ${rnd(m.p)} · Ж ${rnd(m.f)} · У ${rnd(m.c)} · ${r.t} мин`}</div></div></button>`).join('')}`;
    h += `<details class="card"><summary style="cursor:pointer;font-weight:700;min-height:28px">${T`Свой продукт (на 100 г)`}</summary><div class="grid2" style="margin-top:10px"><input id="cN" placeholder="${T`Название`}" style="grid-column:1/-1"><input id="cK" type="text" inputmode="decimal" placeholder="${T`Ккал`}"><input id="cP" type="text" inputmode="decimal" placeholder="${T`Белки`}"><input id="cF" type="text" inputmode="decimal" placeholder="${T`Жиры`}"><input id="cC" type="text" inputmode="decimal" placeholder="${T`Углеводы`}"></div><button class="btn sec" data-act="cfood" style="margin-top:10px">${T`Сохранить продукт`}</button></details>`;
    h += `<div class="grid2"><div class="card"><b>${T`Сканер штрихкодов`}</b><div class="lbl">${T`Появится в версии из App Store`}</div></div><div class="card"><b>${T`Калории по фото`}</b><div class="lbl">${T`Появится в версии из App Store`}</div></div></div><p class="lbl">${T`Значения продуктов — средние табличные. Норма: ${t.k} ккал, Б ${t.p} г, Ж ${t.f} г, У ${t.c} г (расход ~${t.tdee} ккал${S.tdee ? T(', уточнён по твоим данным') : ''}).`}</p>`;
    return h;
  }
  function foodRes() {
    const q = ui.q.trim().toLowerCase(), F = allFoods();
    if (ui.sel != null) { const f = F[ui.sel]; if (!f) { ui.sel = null; return ''; } return `<div class="card okbox" style="margin:10px 0 0"><b>${esc(f[0])}</b><div class="lbl">${T`на 100 г: ${f[1]} ккал · Б ${f[2]} · Ж ${f[3]} · У ${f[4]}`}</div><div class="row" style="margin-top:8px;gap:8px"><input id="fg" type="text" inputmode="decimal" value="100" aria-label="${T`Граммы`}" style="max-width:110px"><span class="lbl">${T`г`}</span><button class="btn" data-act="fadd" style="flex:1;min-height:44px">${T`Добавить в «${T(ui.meal)}»`}</button></div><button class="lbl" data-act="fcancel" style="margin-top:4px;min-height:40px;padding:0 4px">${T`Отмена`}</button></div>`; }
    if (!q) return '';
    const res = F.map((f, i) => [f, i]).filter(([f]) => f[0].toLowerCase().includes(q)).sort((a, b) => (b[0][0].toLowerCase().startsWith(q) ? 1 : 0) - (a[0][0].toLowerCase().startsWith(q) ? 1 : 0)).slice(0, 8);
    return res.length ? `<div class="list" style="margin-top:6px">${res.map(([f, i]) => `<button class="row" data-act="fsel" data-v="${i}" style="width:100%;text-align:left"><span>${esc(f[0])}</span><span class="lbl num">${T`${f[1]} ккал`}</span></button>`).join('')}</div>` : `<div class="lbl" style="margin-top:8px">${T`Не нашёл. Добавь как свой продукт ниже.`}</div>`;
  }
  const rMac = (r, m = 1) => r.ing.reduce((s, [i, g]) => { const f = allFoods()[i] || ['', 0, 0, 0, 0], q = g * m / 100; return { k: s.k + f[1] * q, p: s.p + f[2] * q, f: s.f + f[3] * q, c: s.c + f[4] * q }; }, { k: 0, p: 0, f: 0, c: 0 });
  const MEAT = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  function autoTags(r) { const M = rMac(r), t = []; if (!M.k) return t; const pr = M.p * 4 / M.k >= .25; if (pr) t.push('protein'); if ((r.t || 99) <= 15) t.push('quick'); if (pr && M.k <= 550) t.push('cut'); if (M.k >= 600) t.push('bulk'); if (!r.ing.some(([i]) => MEAT.includes(i))) t.push('veg'); return t; }
  const myR = () => (S.myr || []).map(r => Object.assign({}, r, { mine: true, tags: autoTags(r) }));
  const allR = () => D.R.concat(myR());
  const findR = id => allR().find(x => x.id === id);
  function vRNew(id) {
    if (!ui.rd || ui.rd.forId !== (id || 'new')) { const r = id && (S.myr || []).find(x => x.id === id); ui.rd = r ? { forId: id, id, n: r.n, t: r.t, ing: r.ing.map(x => x.slice()), st: r.st.join('\n') } : { forId: 'new', n: '', t: 15, ing: [], st: '' }; ui.rq = ''; }
    const d = ui.rd, F = allFoods();
    return `${back('food', T('Питание'))}<h1>${id ? T('Изменить рецепт') : T('Свой рецепт')}</h1><div class="card"><label class="lbl" for="rdN">${T`Название`}</label><input id="rdN" data-rd="n" value="${esc(d.n)}" maxlength="60" placeholder="${T`Например: мамины сырники`}"><label class="lbl" for="rdT" style="display:block;margin-top:10px">${T`Минут на готовку`}</label><input id="rdT" data-rd="t" type="text" inputmode="numeric" value="${d.t}" style="max-width:120px"></div><div class="card"><h3>${T`Ингредиенты`}</h3><div class="list" id="rdI">${rdRows()}</div><input id="rdQ" placeholder="${T`Добавить продукт: поиск`}" value="${esc(ui.rq || '')}" autocomplete="off" aria-label="${T`Поиск продукта`}" style="margin-top:8px"><div id="rdR">${rdRes()}</div><div id="rdM" class="okbox card" style="margin:10px 0 0">${rdMac()}</div><p class="lbl" style="margin-bottom:0">${T`Нет нужного продукта? Добавь его как «Свой продукт» на экране питания.`}</p></div><div class="card"><label class="lbl" for="rdS">${T`Как готовить — каждый шаг с новой строки`}</label><textarea id="rdS" data-rd="st" rows="6" maxlength="2000">${esc(d.st)}</textarea></div><button class="btn" data-act="rdsave">${T`Сохранить рецепт`}</button>`;
  }
  function rdRows() { const d = ui.rd, F = allFoods(); return d.ing.length ? d.ing.map(([i, g], k) => `<div class="row"><span style="flex:1">${esc((F[i] || ['?'])[0])}</span><input type="text" inputmode="numeric" value="${g}" data-rdg="${k}" aria-label="${T`Граммы`}" style="max-width:80px;min-height:40px"><span class="lbl">${T`г`}</span><button class="chip" data-act="rddel" data-v="${k}" aria-label="${T`Удалить`}" style="min-height:36px">✕</button></div>`).join('') : `<div class="empty">${T`Добавь хотя бы один продукт`}</div>`; }
  function rdRes() { const q = (ui.rq || '').trim().toLowerCase(); if (!q) return ''; const res = allFoods().map((f, i) => [f, i]).filter(([f]) => f[0].toLowerCase().includes(q)).slice(0, 6); return res.length ? `<div class="list">${res.map(([f, i]) => `<button class="row" data-act="rdadd" data-v="${i}" style="width:100%;text-align:left"><span>${esc(f[0])}</span><span class="chip on" style="min-height:32px">+ 100 ${T`г`}</span></button>`).join('')}</div>` : `<div class="lbl" style="margin-top:6px">${T`Не нашёл. Добавь как свой продукт ниже.`}</div>`; }
  function rdMac() { const M = rMac({ ing: ui.rd.ing }); return `<b>${T`Весь рецепт: ${rnd(M.k)} ккал`}</b><div class="lbl num">${T`Б`} ${rnd(M.p)} · ${T`Ж`} ${rnd(M.f)} · ${T`У`} ${rnd(M.c)}</div>`; }
  function vRecipe(id) {
    const r = findR(id); if (!r) return back('food') + `<div class="empty">${T`Рецепт не найден`}</div>`;
    if (!r.ing.length || !rMac(r).k) return back('food') + `<div class="empty">${T`Рецепт не найден`}</div>`;
    const base = rMac(r); if (!ui.kc || ui.kcFor !== id) { ui.kc = Math.round(base.k / 50) * 50; ui.kcFor = id; }
    const m = ui.kc / base.k, M = rMac(r, m);
    return `${back('food', T('Питание'))}<h1>${esc(r.n)}</h1><div style="margin:4px 0 10px">${r.mine ? `<span class="tag p">${T`мой рецепт`}</span>` : ''}${r.tags.map(t => `<span class="tag">${{ protein: T('много белка'), quick: T('быстро'), cut: T('сушка'), bulk: T('масса'), veg: T('без мяса'), halal: T('халяль') }[t]}</span>`).join('')}<span class="tag">${T`${r.t} мин`}</span></div><div class="card"><div class="row"><span class="lbl">${T`Калорийность порции`}</span><span class="big num" id="kcv">${ui.kc}</span></div><input type="range" min="200" max="1400" step="50" value="${ui.kc}" data-kc="1" style="accent-color:var(--acc);padding:0;border:0;background:none" aria-label="${T`Калорийность порции`}"><div class="row num" style="font-size:14px" id="kcm"><span>${T`Б`} <b>${rnd(M.p)}</b> ${T`г`}</span><span>${T`Ж`} <b>${rnd(M.f)}</b> ${T`г`}</span><span>${T`У`} <b>${rnd(M.c)}</b> ${T`г`}</span></div></div><div class="card"><h3>${T`Ингредиенты`}</h3><div class="list" id="kci">${r.ing.map(([i, g]) => `<div class="row"><span>${esc((allFoods()[i] || ['?'])[0])}</span><b class="num">${T`${rnd(g * m)} г`}</b></div>`).join('')}</div></div><div class="card"><h3>${T`Как готовить`}</h3><ol style="margin:0;padding-left:20px">${r.st.map(s => `<li style="margin-bottom:6px">${esc(s)}</li>`).join('')}</ol></div><div class="seg">${MEALS.map(x => `<button class="${ui.meal === x ? 'on' : ''}" data-act="meal" data-v="${x}">${T(x)}</button>`).join('')}</div><button class="btn" data-act="ate" data-v="${id}">${T`Съел — добавить в «${T(ui.meal)}»${ui.fd !== dk() ? ', ' + fd(pd(ui.fd)) : ''}`}</button><button class="btn sec" data-act="toshop" data-v="${id}" style="margin-top:10px">${T`В список покупок`}</button><button class="btn sec" data-act="rshare" data-v="${id}" style="margin-top:10px">${T`Поделиться рецептом`}</button>${r.mine ? `<div class="row" style="gap:8px;margin-top:10px"><button class="btn sec" data-act="go" data-v="redit-${id}">${T`Изменить`}</button>${ui.rdel === id ? `<button class="btn" data-act="rdel" data-v="${id}">${T`Точно удалить?`}</button>` : `<button class="btn sec" data-act="rdel" data-v="${id}" style="color:var(--acct)">${T`Удалить`}</button>`}</div>` : ''}`;
  }
  function vShop() {
    const a = S.shop;
    return `${back('food', T('Питание'))}<h1>${T`Список покупок`}</h1>${a.length ? `<div class="card"><div class="list">${a.map((x, i) => `<label class="row" style="cursor:pointer"><span style="${x.done ? 'text-decoration:line-through;color:var(--mute)' : ''}">${esc(x.fi != null && allFoods()[x.fi] ? allFoods()[x.fi][0] : x.n)}</span><span class="row" style="gap:10px"><b class="num">${T`${rnd(x.g)} г`}</b><input type="checkbox" data-shop="${i}" ${x.done ? 'checked' : ''} style="width:24px;min-height:24px"></span></label>`).join('')}</div></div><button class="btn sec" data-act="shopclear">${T`Убрать купленное`}</button>` : `<div class="empty">${T`Пусто. Открой рецепт и нажми «В список покупок».`}</div>`}`;
  }

  /* ---------- прогресс ---------- */
  function vProg() {
    const t = trend(), fc = forecast(), p = S.prof, ad = adaptive(), last = t[t.length - 1];
    let h = `<h1 style="margin-top:4px">${T`Прогресс`}</h1><div class="card"><div class="row" style="flex-wrap:wrap"><div><div class="lbl">${T`Вес, тренд`}</div><span class="big num">${T`${R1(curW())} кг`}</span></div>${t.length > 1 ? `<span class="tag ${(curW() - t[0].v) * (p.goal === 'bulk' ? 1 : -1) > 0 ? 'p' : ''}">${T`${curW() - t[0].v > 0 ? '+' : ''}${R1(curW() - t[0].v)} кг с ${fd(pd(t[0].d))}`}</span>` : ''}</div>${chart(t, fc)}<div class="lbl">${T`Точки — взвешивания, линия — тренд без скачков воды${fc.done ? '' : T(', пунктир — прогноз этапа')}.`}</div><div class="row" style="gap:8px;margin-top:10px"><input id="wIn" type="text" inputmode="decimal" placeholder="${T`Вес сегодня, кг`}" aria-label="${T`Вес сегодня`}" value="${ui.wAsk || ''}"><button class="btn" data-act="wsave" style="width:auto">${T`Записать`}</button></div>${ui.wAsk ? `<div class="card warnbox" style="margin:10px 0 0"><b>${T`${ui.wAsk} кг — точно?`}</b><p class="small" style="margin:6px 0 10px">${T`Это на ${R1(Math.abs(ui.wAsk - last.w))} кг ${ui.wAsk > last.w ? T('больше') : T('меньше')}, чем прошлое взвешивание (${last.w} кг). За пару дней так обычно не бывает — возможно, опечатка.`}</p><div class="row" style="gap:8px"><button class="btn sec" data-act="wno">${T`Исправить`}</button><button class="btn" data-act="wyes">${T`Да, записать`}</button></div></div>` : ''}</div>`;
    if (!fc.done) h += `<div class="card"><div class="row"><div><div class="lbl">${T`Этап «${esc(fc.s.n)}»`}</div><b>${T`до ${R1(fc.s.to)} кг: ${fd(fc.a)} — ${fd(fc.b)}`}</b></div></div><p class="small" style="margin:6px 0 0">${T`План: ${R1(fc.s.rate)} кг в неделю.`}${fc.rr != null ? ` ${T`По факту: ${fc.rr > 0 ? '+' : ''}${R1(fc.rr)} кг в неделю.`}` : T(' Прогноз уточнится после 10 дней взвешиваний.')}</p>${fc.rr != null && (S.prof.goal === 'cut' ? fc.rr > 0.1 : fc.rr < -0.1) ? `<p class="small" style="margin:8px 0 0;color:var(--warnt)"><b>${T`Вес идёт не в ту сторону.`}</b> ${T`Проверь, всё ли записываешь в дневник питания: соусы, напитки и перекусы — частая причина. Норма сейчас: ${targets().k} ккал.`}</p>` : ''}</div>`;
    { const gr = Object.entries(S.grat || {}).sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, 7); if (gr.length) h += `<div class="card"><h3>${T`Дневник благодарности`}</h3>${gr.map(([d, t]) => `<p class="small" style="margin:8px 0 0"><span class="lbl">${fd(pd(d))}</span><br>${esc(t)}</p>`).join('')}</div>`; }
    { const xp = xpTotal(), L = lvlOf(xp), si = streakInfo(), got = S.badges || {}, ids = Object.keys(D.BADGES), n = ids.filter(id => got[id]).length;
      h += rewardsHtml();
      h += `<details class="card"><summary style="cursor:pointer"><b>${T`Ещё достижения`}</b></summary><div style="margin-top:10px"><div class="row"><h3 style="margin:0">${T`Награды`}</h3><span class="tag p">${n} / ${ids.length}</span></div><div class="row" style="margin:8px 0 12px;flex-wrap:wrap"><span>${T`Уровень ${L} · ${xp} XP`}</span><span>${FLAME} ${T`Серия: ${si.n} · рекорд: ${Math.max(S.best || 0, si.n)}`}</span></div><div class="grid3">${ids.map(id => { const [ic, nm, ds] = D.BADGES[id], on = !!got[id]; return `<div style="text-align:center;padding:8px 4px;border-radius:14px;background:${on ? 'color-mix(in srgb,var(--warn) 14%,var(--card))' : 'var(--soft)'};${on ? '' : 'opacity:.55'}"><div style="font-size:26px;${on ? '' : 'filter:grayscale(1)'}">${ic}</div><b style="font-size:12px;display:block;line-height:1.2;overflow-wrap:anywhere;hyphens:auto">${esc(nm)}</b><div class="lbl" style="font-size:11px;line-height:1.25;overflow-wrap:anywhere;hyphens:auto">${on ? fd(pd(got[id])) : esc(ds)}</div></div>`; }).join('')}</div><p class="lbl" style="margin-bottom:0">${T`Серия растёт за любой активный день: тренировка, 2 минуты или дыхание. Один пропуск в неделю не обнуляет серию.`}</p></div></div></details>`;
      h += `<div class="card"><div class="row"><h3 style="margin:0">${T`Фотодневник`}</h3><button class="chip on" data-act="bodyphoto">${T`+ Фото тела`}</button></div><p class="lbl">${T`Фото «до и после» и пруфы после тренировок. Хранятся только на этом телефоне.`}</p><div id="photos"><div class="empty">…</div></div></div>`; }
    h += `<div class="card"><h3>${T`Путь к цели`}</h3>${fc.st.map((s, i) => `<div class="row" style="justify-content:flex-start;gap:12px;padding:8px 0"><span style="width:28px;height:28px;flex:none;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:700;background:${i < fc.i ? 'var(--ok)' : i === fc.i ? 'var(--accd)' : 'var(--soft)'};color:${i <= fc.i ? '#fff' : 'var(--mute)'}">${i < fc.i ? '✓' : i + 1}</span><div><b>${esc(s.n)}</b><div class="lbl">${s.rate ? `${T`${R1(s.from)} → ${R1(s.to)} кг · ~${Math.max(1, rnd(s.weeks))} нед`}` : esc(s.d)}</div></div></div>`).join('')}</div>`;
    if (ad) h += `<div class="card okbox"><b>${T`Твой реальный расход: ~${ad.tdee} ккал`}</b><p class="small" style="margin:6px 0 10px">${T`По ${ad.logged} дням дневника и изменению веса за ${ad.days} дней. Формула давала ~${targets().tdee} ккал.`}</p>${S.tdee === ad.tdee ? `<span class="tag p">${T`используется`}</span>` : `<button class="btn ok" data-act="usetdee" data-v="${ad.tdee}">${T`Использовать для нормы`}</button>`}</div>`;
    else h += `<div class="card"><b>${T`Личный расход калорий`}</b><p class="small" style="margin:6px 0 0">${T`Через 2 недели взвешиваний и дневника питания посчитаю твой реальный расход — точнее любой формулы.`}</p></div>`;
    const wk = weekStats(); h += `<div class="card"><h3>${T`Итог недели`}</h3>${wk.map(([a, b, f]) => `<div style="margin:8px 0"><div class="row small"><span>${a}</span><b>${b}</b></div><div class="bar"><i style="width:${f * 100}%"></i></div></div>`).join('')}</div>`;
    const bars = Array.from({ length: 8 }, (_, i) => { const end = addDays(new Date(), -7 * (7 - i)), st = addDays(end, -6); return S.hist.filter(x => { const d = dk(new Date(x.t)); return d >= dk(st) && d <= dk(end); }).length; });
    const mx = Math.max(p.days, ...bars);
    h += `<div class="card"><h3>${T`Тренировки по неделям`}</h3><div style="display:grid;grid-template-columns:repeat(8,1fr);gap:6px;align-items:end;height:90px;margin-top:8px">${bars.map(v => `<div style="display:flex;flex-direction:column;justify-content:flex-end;height:100%"><div class="lbl num" style="text-align:center">${v || ''}</div><i style="display:block;height:${Math.max(3, v / mx * 70)}px;border-radius:5px;background:${v >= p.days ? 'var(--acc)' : 'var(--musc)'}"></i></div>`).join('')}</div><div class="row lbl" style="margin-top:4px"><span>${T`8 нед назад`}</span><span>${T`эта неделя`}</span></div></div>`;
    const prs = {}; S.hist.forEach(x => (x.ex || []).forEach(e => { prs[e.id] = Math.max(prs[e.id] || 0, ...e.sets); }));
    h += `<div class="card"><h3>${T`Рекорды`}</h3>${Object.keys(prs).length ? `<div class="list">${Object.entries(prs).map(([id, v]) => `<div class="row"><span>${esc(D.EX[id].n)}</span><b class="num">${v} ${D.EX[id].type === 'time' ? T('с') : T('повт.')}</b></div>`).join('')}</div>` : `<div class="empty">${T`Появятся после первой тренировки`}</div>`}</div>`;
    const lm = S.meas[S.meas.length - 1], fm = S.meas[0];
    h += `<div class="card"><h3>${T`Замеры, см`}</h3><div class="grid3">${[['waist', T('Талия')], ['chest', T('Грудь')], ['hips', T('Бёдра')]].map(([k, l]) => `<div><label class="lbl" for="m-${k}">${l}${lm && lm[k] ? ` · ${lm[k]}` : ''}${lm && fm && lm !== fm && lm[k] && fm[k] ? ` (${lm[k] - fm[k] > 0 ? '+' : ''}${R1(lm[k] - fm[k])})` : ''}</label><input id="m-${k}" type="text" inputmode="decimal"></div>`).join('')}</div><button class="btn sec" data-act="msave" style="margin-top:10px">${T`Сохранить замеры`}</button></div>`;
    return h;
  }
  function weekStats() {
    const t = targets(), now = new Date(), mon = addDays(now, -((now.getDay() + 6) % 7)), days = []; for (let d = mon; dk(d) <= dk(now); d = addDays(d, 1)) days.push(dk(d));
    const wk = S.hist.filter(x => dk(new Date(x.t)) >= days[0]).length, prot = days.filter(d => sumFood(d).p >= t.p * .9).length, wat = days.filter(d => (S.water[d] || 0) >= t.water * .9).length;
    return [[T('Тренировки'), `${T`${wk} из ${S.prof.days}`}`, Math.min(1, wk / S.prof.days)], [T('Белок в норме'), `${T`${prot} из ${days.length} дн.`}`, prot / days.length], [T('Вода в норме'), `${T`${wat} из ${days.length} дн.`}`, wat / days.length]];
  }
  function chart(t, fc) {
    if (t.length < 1) return '';
    const W0 = 340, H0 = 170, d0 = pd(t[0].d), endD = fc.done ? pd(t[t.length - 1].d) : fc.b, span = Math.max(14, (endD - d0) / 864e5);
    const vals = t.map(o => o.w).concat(fc.done ? [] : [fc.s.to]); let lo = Math.min(...vals) - 1, hi = Math.max(...vals) + 1;
    const X = d => 30 + (pd(d) - d0) / 864e5 / span * (W0 - 40), Y = v => 14 + (hi - v) / (hi - lo) * (H0 - 36), XD = dt => 30 + (dt - d0) / 864e5 / span * (W0 - 40);
    let s = `<svg viewBox="0 0 ${W0} ${H0}" width="100%" role="img" aria-label="${T`График веса`}">`;
    [hi - 1, (hi + lo) / 2, lo + 1].forEach(v => { s += `<line x1="30" x2="${W0}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="var(--line)"/><text x="0" y="${(Y(v) + 4).toFixed(1)}" font-size="10" fill="var(--mute)">${R1(v)}</text>`; });
    if (!fc.done) { const lx = X(t[t.length - 1].d), ly = Y(t[t.length - 1].v); s += `<rect x="${XD(fc.a).toFixed(1)}" y="${(Y(fc.s.to) - 6).toFixed(1)}" width="${Math.max(4, XD(fc.b) - XD(fc.a)).toFixed(1)}" height="12" rx="6" fill="color-mix(in srgb,var(--ok) 25%,transparent)"/><line x1="${lx.toFixed(1)}" y1="${ly.toFixed(1)}" x2="${((XD(fc.a) + XD(fc.b)) / 2).toFixed(1)}" y2="${Y(fc.s.to).toFixed(1)}" stroke="var(--ok)" stroke-width="2" stroke-dasharray="5 5"/>`; }
    s += t.map(o => `<circle cx="${X(o.d).toFixed(1)}" cy="${Y(o.w).toFixed(1)}" r="3" fill="var(--musc)"/>`).join('');
    if (t.length > 1) s += `<polyline points="${t.map(o => X(o.d).toFixed(1) + ',' + Y(o.v).toFixed(1)).join(' ')}" fill="none" stroke="var(--acc)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    else s += `<circle cx="${X(t[0].d).toFixed(1)}" cy="${Y(t[0].v).toFixed(1)}" r="5" fill="var(--acc)"/>`;
    s += `<text x="30" y="${H0 - 4}" font-size="10" fill="var(--mute)">${fd(d0)}</text><text x="${W0}" y="${H0 - 4}" font-size="10" fill="var(--mute)" text-anchor="end">${fd(endD)}</text></svg>`;
    return s;
  }

  /* ---------- таймер ---------- */
  const PRE = [[T('Табата'), 10, 20, 10, 8], ['HIIT 40/20', 10, 40, 20, 10], ['EMOM 10', 10, 60, 0, 10], [T('Отдых 90 с'), 0, 90, 0, 1]];
  let TM = { cfg: PRE[0].slice(1), seq: [], i: 0, left: 0, run: false, end: 0, done: false, pre: 0 };
  function tBuild() { const [pr, w, r, n] = TM.cfg, s = []; if (pr) s.push([T('Приготовься'), pr, 'p']); for (let i = 1; i <= n; i++) { s.push([`${T`Работа · ${i}/${n}`}`, w, 'w']); if (r && i < n) s.push([T('Отдых'), r, 'r']); } TM.seq = s; TM.i = 0; TM.left = s[0][1]; TM.run = false; TM.done = false; }
  tBuild();
  setInterval(() => { if (!TM.run) return; TM.left = (TM.end - Date.now()) / 1000; const sec = Math.ceil(TM.left); if (sec !== TM.ls) { TM.ls = sec; if (sec <= 3 && sec > 0) beep(660, .06); if (route() === 'timer') tPaint(); } if (TM.left <= 0) { TM.i++; if (TM.i >= TM.seq.length) { TM.run = false; TM.done = true; beep(1040, .4); say(T('Готово')); render(); return; } TM.left = TM.seq[TM.i][1]; TM.end = Date.now() + TM.left * 1000; beep(TM.seq[TM.i][2] === 'w' ? 1040 : 520, .25); say(TM.seq[TM.i][2] === 'w' ? T('Работа') : T('Отдых')); if (route() === 'timer') render(); } }, 150);
  function tPaint() { const el = $('#tcd'); if (el) el.textContent = mmss(TM.left); const rg = $('#tring'), s = TM.seq[TM.i]; if (rg && s) rg.setAttribute('stroke-dashoffset', (879.6 * (1 - TM.left / s[1])).toFixed(1)); }
  function vTimer() {
    const s = TM.seq[TM.i] || ['', 1, 'w'], col = TM.done ? 'var(--ok)' : s[2] === 'w' ? 'var(--acc)' : s[2] === 'r' ? 'var(--rest)' : 'var(--warnt)';
    return `${back('train', T('Тренировки'))}<h1>${T`Интервальный таймер`}</h1><div style="position:relative;max-width:320px;margin:0 auto;aspect-ratio:1"><svg viewBox="0 0 320 320" style="position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)" aria-hidden="true"><circle cx="160" cy="160" r="140" fill="none" stroke="var(--soft)" stroke-width="16"/><circle id="tring" cx="160" cy="160" r="140" fill="none" stroke="${col}" stroke-width="16" stroke-linecap="round" stroke-dasharray="879.6" stroke-dashoffset="${TM.done ? 0 : (879.6 * (1 - TM.left / s[1])).toFixed(1)}"/></svg><div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><div class="big num" id="tcd" style="font-size:64px;color:${col}">${TM.done ? '00:00' : mmss(TM.left)}</div><b style="font-size:18px">${TM.done ? T('Готово!') : esc(s[0])}</b></div></div><div class="row" style="gap:8px;margin:14px 0"><button class="btn" data-act="tt">${TM.run ? T('Пауза') : TM.done ? T('Ещё раз') : T('Старт')}</button><button class="btn sec" data-act="treset" style="width:auto">${T`Сброс`}</button></div><div class="card"><div class="gap" style="margin-bottom:10px">${PRE.map((p, i) => `<button class="chip ${TM.pre === i ? 'on' : ''}" data-act="tpre" data-v="${i}">${p[0]}</button>`).join('')}</div><div class="grid2">${[[T('Подготовка, с'), 0], [T('Работа, с'), 1], [T('Отдых, с'), 2], [T('Раунды'), 3]].map(([l, k]) => `<div><label class="lbl" for="tc${k}">${l}</label><input id="tc${k}" type="number" inputmode="numeric" min="0" value="${TM.cfg[k]}" data-tc="${k}"></div>`).join('')}</div></div>`;
  }

  /* ---------- дыхание ---------- */
  let B = null;
  const bDur = b => b.seq ? Math.round(b.seq.reduce((a, x) => a + x[1], 0) * b.cycles / 60) : 12;
  function vBreath() {
    if (B) return vBreathRun();
    const ok = ui.bsafe, open = ui.bopen || '';
    const card = b => `<div class="card"><div class="row" style="align-items:flex-start"><div><b>${esc(b.n)}</b><div class="lbl">${esc(b.d)}</div><div class="lbl" style="margin-top:4px">~${bDur(b)} ${T`мин`}</div></div><button class="chip on" data-act="bstart" data-v="${b.id}" ${b.risky && !ok ? 'disabled style="opacity:.45;flex:none"' : 'style="flex:none"'}>${T`Начать`}</button></div><button class="lbl" data-act="bhow" data-v="${b.id}" style="margin-top:6px;min-height:36px;color:var(--acct);font-weight:700">${open === b.id ? T('Скрыть') : T('Как делать')}</button>${open === b.id ? `<ol class="small" style="margin:4px 0 0;padding-left:20px">${(b.how || []).map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}</div>`;
    const grp = (g, title) => `<h2 style="margin-top:16px">${title}</h2>` + D.BREATH.filter(b => b.g === g).map(card).join('');
    const safe = `<div class="card warnbox"><p class="small" style="margin:0 0 8px">${T`Только сидя или лёжа. Никогда в воде, в ванной, за рулём: можно потерять сознание. Нельзя при беременности и эпилепсии; при болезнях сердца — сначала к врачу.`}</p><label class="row" style="justify-content:flex-start;gap:12px;min-height:44px;cursor:pointer"><input type="checkbox" data-bsafe="1" ${ok ? 'checked' : ''} style="width:24px;height:24px;min-height:24px;flex:none"><span class="small">${T`Я сижу или лежу, рядом нет воды, я не за рулём`}</span></label></div>`;
    const holds = S.breath.filter(x => x.h && x.h.length);
    return `${back('train', T('Тренировки'))}<h1>${T`Дыхание`}</h1><p class="mute" style="margin-top:0">${T`Пранаяма и дыхательные техники. Выбери, что нужно сейчас.`}</p>${grp('calm', T('Успокоиться'))}${grp('sleep', T('Для сна'))}<h2 style="margin-top:16px">${T`Взбодриться`}</h2>${safe}${D.BREATH.filter(b => b.g === 'energy').map(card).join('')}<div class="card"><h3>${T`Задержки дыхания`}</h3>${holds.length ? `<div class="list">${holds.slice(-6).reverse().map(x => `<div class="row"><span>${fd(new Date(x.t))}</span><span class="num">${x.h.map(mmss).join(' · ')}</span></div>`).join('')}</div>` : `<div class="empty">${T`Появятся после практики Вима Хофа`}</div>`}</div>`;
  }
  function bStart(id) { const b = D.BREATH.find(x => x.id === id); B = { b, t0: performance.now(), start: performance.now(), round: 1, ph: 'breathe', holds: [], step: 0, cyc: 1, done: false }; beep(440, .1); say(b.id === 'wimhof' ? T('Начинаем. Глубокий вдох, свободный выдох') : b.n); go('breath'); }
  function bPhase(ph) { B.ph = ph; B.t0 = performance.now(); if (ph === 'hold') { beep(330, .3); say(T('Выдохни и задержи дыхание')); } if (ph === 'recover') { beep(660, .3); say(T('Глубокий вдох и задержи')); } if (ph === 'breathe') say(T('Раунд ') + B.round); render(); }
  function vBreathRun() {
    const b = B.b; if (B.done) return `<div style="text-align:center;padding-top:40px"><div class="big">${T`Готово`}</div><p class="mute">${B.holds.length ? T('Задержки: ') + B.holds.map(mmss).join(' · ') : T('Посиди спокойно минуту.')}</p></div><button class="btn" data-act="bend">${T`Закрыть`}</button>`;
    return `<div class="row" style="margin:2px 0 8px"><button class="chip" data-act="bend">${T`✕ Закончить`}</button><div class="lbl">${esc(b.n)}</div></div><div style="position:relative;aspect-ratio:1;max-width:340px;margin:10px auto;display:grid;place-items:center"><div id="bub" style="position:absolute;inset:6%;border-radius:50%;border:3px solid var(--rest);background:color-mix(in srgb,var(--rest) 16%,transparent);transform:scale(.55)"></div><div style="position:relative;text-align:center"><div class="lbl" id="bRd"></div><div class="big num" id="bBig" style="font-size:56px"></div><b id="bPh" style="font-size:18px"></b><div class="lbl" id="bSub" style="max-width:220px"></div></div></div>${b.id === 'wimhof' ? `<button class="btn" data-act="bair" id="bAir" style="display:${B.ph === 'hold' ? 'flex' : 'none'}">${T`Вдохнуть`}</button>` : ''}`;
  }
  const ease = x => .5 - Math.cos(Math.PI * x) / 2;
  function logBreath(h) { const min = Math.max(1, Math.round((performance.now() - B.start) / 60000)); S.breath.push({ t: Date.now(), id: B.b.id, min, h: h || [] }); save(); award(); }
  setInterval(() => {
    if (!B || B.done || route() !== 'breath') return;
    const el = (performance.now() - B.t0) / 1000, bub = $('#bub'); if (!bub) return;
    let sc = .55, col = 'var(--rest)', big = '', ph = '', sub = '', rd = '';
    if (B.b.id === 'wimhof') {
      const N = 30, tp = 3, R = 3; rd = `${T`Раунд ${B.round} из ${R}`}`;
      if (B.ph === 'breathe') { const i = Math.floor(el / tp); if (i >= N) { bPhase('hold'); return; } const f = (el % tp) / tp, inh = f < .5; sc = .55 + .45 * (inh ? ease(f * 2) : ease(1 - (f - .5) * 2)); if (i !== B.li) { B.li = i; beep(inh ? 392 : 330, .05); } big = i + 1; ph = inh ? T('Вдох') : T('Выдох'); sub = T('Глубоко и свободно'); }
      else if (B.ph === 'hold') { sc = .8; col = 'var(--ink)'; big = mmss(el); ph = T('Задержка'); sub = T('Нажми «Вдохнуть», когда захочется'); }
      else { const l = 15 - el; if (l <= 0) { if (B.round < R) { B.round++; bPhase('breathe'); } else { B.done = true; logBreath(B.holds.map(rnd)); say(T('Готово')); render(); } return; } sc = 1; col = 'var(--warn)'; big = Math.ceil(l); ph = T('Держи вдох'); sub = T('Потом спокойный выдох'); }
    } else {
      const seq = B.b.seq, cyc = seq.reduce((a, s) => a + s[1], 0), c = Math.floor(el / cyc) + 1; if (c > B.b.cycles) { B.done = true; logBreath(); say(T('Готово')); render(); return; }
      let x = el % cyc, k = 0; while (x >= seq[k][1]) { x -= seq[k][1]; k++; }
      const [nm, d, a0, a1, cnt] = seq[k], f = Math.min(1, x / d);
      if (k !== B.lk) { B.lk = k; beep(a1 > a0 ? 523 : a1 < a0 ? 392 : 330, .07); if (d >= 3 && nm !== B.lastNm) say(T(nm)); B.lastNm = nm; }
      sc = a0 + (a1 - a0) * ease(f); col = a1 > a0 ? 'var(--rest)' : a1 < a0 ? 'var(--ok)' : 'var(--warn)';
      big = cnt || Math.ceil(d - x); ph = T(nm); rd = `${T`Цикл ${c} из ${B.b.cycles}`}`; sub = B.b.cue || '';
    }
    bub.style.transform = `scale(${sc.toFixed(3)})`; bub.style.borderColor = col; bub.style.background = `color-mix(in srgb, ${col} 16%, transparent)`;
    $('#bBig').textContent = big; $('#bPh').textContent = ph; $('#bSub').textContent = sub; $('#bRd').textContent = rd; const ba = $('#bAir'); if (ba) ba.style.display = B.ph === 'hold' ? 'flex' : 'none';
  }, 60);

  /* ---------- настройки ---------- */
  function vSettings() {
    const p = S.prof;
    const num = (k, l, u = '') => `<div><label class="lbl" for="s-${k}">${l}${u}</label><input id="s-${k}" type="text" inputmode="decimal" value="${p[k]}" data-prof="${k}"></div>`;
    return `${back('today', T('Сегодня'))}<h1>${T`Настройки`}</h1>${S.skipOnb ? `<div class="card" style="border-color:var(--acc)"><b>${T`Собери свой план`}</b><p class="small" style="margin:4px 0 10px">${T`Ответь на несколько вопросов — подберу тренировки и питание под твою цель. История и прогресс сохранятся.`}</p><button class="btn" data-act="replan">${T`Собрать мой план`}</button></div>` : ''}${p.goal === 'keep' ? '' : chkHtml(goalCheck(p.goal, R1(curW()), p.h, p.target), 'pfix')}<div class="card"><h3>${T`Мой стиль`}</h3>${styleHtml(mySty(), 'sty')}</div><div class="card"><h3>${T`Профиль`}</h3><label class="lbl" for="s-name">${T`Имя`}</label><input id="s-name" value="${esc(p.name)}" data-prof="name" data-str="1"><div class="grid2" style="margin-top:10px">${num('age', T('Возраст'))}${num('h', T('Рост'), T(', см'))}${num('target', T('Цель'), T(', кг'))}<div><label class="lbl" for="s-sex">${T`Пол`}</label><select id="s-sex" data-prof="sex" data-str="1"><option value="m" ${p.sex === 'm' ? 'selected' : ''}>${T`Мужской`}</option><option value="f" ${p.sex === 'f' ? 'selected' : ''}>${T`Женский`}</option></select></div></div><h3 style="margin-top:14px">${T`Цель`}</h3><div class="seg">${GOALS.map(([k, t]) => `<button class="${p.goal === k ? 'on' : ''}" data-act="pset" data-k="goal" data-v="${k}">${t}</button>`).join('')}</div><h3>${T`Тренировок в неделю`}</h3><div class="seg">${[2, 3, 4, 5].map(k => `<button class="${p.days === k ? 'on' : ''}" data-act="pset" data-k="days" data-v="${k}" data-n="1">${k}</button>`).join('')}</div><h3>${T`В какие дни`}</h3><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-bottom:12px">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button class="chip ${trainDays().includes(d) ? 'on' : ''}" data-act="wday" data-v="${d}" style="justify-content:center;padding:0;min-height:44px">${WDS[d]}</button>`).join('')}</div><h3>${T`Минут на тренировку`}</h3><div class="seg">${[15, 25, 40].map(k => `<button class="${p.mins === k ? 'on' : ''}" data-act="pset" data-k="mins" data-v="${k}" data-n="1">${k}</button>`).join('')}</div></div><div class="card"><h3>${T`Инвентарь`}</h3><div class="gap">${D.INV.filter(i => i[0] !== 'chair').map(([k, t]) => `<button class="chip ${p.inv.includes(k) ? 'on' : ''}" data-act="ptog" data-k="inv" data-v="${k}">${t}</button>`).join('')}</div><h3 style="margin-top:14px">${T`Ограничения`}</h3><div class="gap">${LIMS.map(([k, t]) => `<button class="chip ${p.lim.includes(k) ? 'on' : ''}" data-act="ptog" data-k="lim" data-v="${k}">${t}</button>`).join('')}</div></div><div class="card"><h3>${T`Ступени упражнений`}</h3><p class="small mute" style="margin-top:0">${T`Приложение поднимает их само, но можно поправить вручную.`}</p>${['legs', 'hinge', 'push', 'pull', 'core'].map(sl => { const l = ladder(sl), id = pick(sl); return `<div class="row" style="padding:6px 0"><span><b>${SLOTS.find(s => s[0] === sl)[1]}</b><div class="lbl">${id ? esc(D.EX[id].n) : '—'}</div></span><span class="gap"><button class="chip" data-act="lv" data-k="${sl}" data-v="-1" aria-label="${T`Проще`}">−</button><button class="chip" data-act="lv" data-k="${sl}" data-v="1" aria-label="${T`Сложнее`}">+</button></span></div>`; }).join('')}</div><div class="card"><h3>${T`Звук на тренировке`}</h3><div class="seg">${[['beep', T('Сигналы')], ['mute', T('Без звука')]].map(([k, t]) => `<button class="${vmode() === k ? 'on' : ''}" data-act="vmode" data-v="${k}">${t}</button>`).join('')}</div>${vmode() === 'voice' ? (voices().length ? `<label class="lbl" for="s-vc">${T`Голос`}</label><select id="s-vc" data-vc="1">${voices().map(v => `<option value="${esc(v.voiceURI)}" ${bestVoice() && bestVoice().voiceURI === v.voiceURI ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select><button class="btn sec" data-act="vtest" style="margin-top:8px">${T`Проверить голос`}</button><p class="lbl" style="margin-bottom:0">${T`Голоса берутся из телефона. На iPhone качественные голоса можно скачать: Настройки → Универсальный доступ → Устное содержание → Голоса.`}</p>` : `<p class="lbl" style="margin:0">${T`На этом телефоне нет голоса для выбранного языка — будут только сигналы.`}</p>`) : ''}</div><div class="card"><h3>${T`Язык`}</h3>${langPicker()}</div><div class="card"><h3>${T`Данные`}</h3><p class="small mute" style="margin-top:0">${T`Всё хранится только на этом телефоне.`}</p><button class="btn sec" data-act="export">${T`Скачать мои данные`}</button><button class="btn sec" data-act="newch" style="margin-top:8px">${T`Начать челлендж заново`}</button>${ui.resetAsk ? `<div class="card warnbox" style="margin:10px 0 0"><b>${T`Удалить все данные?`}</b><p class="small">${T`Тренировки, вес, питание — всё сотрётся без возможности вернуть.`}</p><div class="row" style="gap:8px"><button class="btn sec" data-act="resetno">${T`Отмена`}</button><button class="btn" data-act="resetyes">${T`Удалить`}</button></div></div>` : `<button class="btn sec" data-act="reset" style="margin-top:8px;color:var(--acct)">${T`Сбросить всё`}</button>`}</div><p class="lbl">${T`«Somi» не заменяет врача. При болях и хронических заболеваниях посоветуйся со специалистом.`}</p>`;
  }

  /* ---------- события ---------- */
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-act]'); if (!b || b.disabled) return;
    const a = b.dataset.act, v = b.dataset.v;
    const A = {
      go: () => go(v), back: () => go(v), hback: () => { if (history.length > 1) history.back(); else go('body'); },
      obset: () => { ui.ob[b.dataset.k] = b.dataset.n ? +v : v; if (b.dataset.k === 'goal') { ui.ob.sty = Object.assign({ cali: true, yoga: true, core: true, int: 'mid', warm: 'mid' }, ui.ob.sty || {}); if (v === 'yoga') Object.assign(ui.ob.sty, { cali: false, yoga: true, int: 'soft' }); else ui.ob.sty.cali = true; } render(); },
      obtog: () => { const arr = ui.ob[b.dataset.k], i = arr.indexOf(v); if (i < 0) arr.push(v); else arr.splice(i, 1); render(); },
      obstep: () => { const k = b.dataset.k, L = { age: [16, 80], h: [140, 210], w: [40, 250], target: [40, 250] }[k]; ui.ob[k] = clamp(ui.ob[k] + +v, L[0], L[1]); render(); },
      lang: () => { if (v === I.code) return; S.set.lang = v; save(); location.reload(); },
      vmode: () => { S.set.vmode = v; save(); render(); if (v === 'voice') say(T('Отлично, продолжаем по плану.')); else beep(880, .15); },
      vtest: () => say(T('Приседания. Колени смотрят туда же, куда носки.'), true),
      bhow: () => { ui.bopen = ui.bopen === v ? '' : v; render(); },
      rdadd: () => { ui.rd.ing.push([+v, 100]); ui.rq = ''; const q = $('#rdQ'); if (q) q.value = ''; $('#rdI').innerHTML = rdRows(); $('#rdR').innerHTML = ''; $('#rdM').innerHTML = rdMac(); },
      rddel: () => { ui.rd.ing.splice(+v, 1); $('#rdI').innerHTML = rdRows(); $('#rdM').innerHTML = rdMac(); },
      rdsave: () => { const d = ui.rd, n = (d.n || '').trim(), t = clamp(parseInt(d.t) || 0, 1, 600); if (!n) return toast(T('Напиши название рецепта')); if (!d.ing.length) return toast(T('Добавь хотя бы один продукт')); if (d.ing.some(([, g]) => !(g >= 1 && g <= 3000))) return toast(T('Вес продукта — от 1 до 3000 г')); if (rMac({ ing: d.ing }).k < 10) return toast(T('Слишком мало калорий для рецепта')); const st = (d.st || '').split('\n').map(x => x.trim()).filter(Boolean); S.myr = S.myr || []; let id = d.id; if (id) { const r = S.myr.find(x => x.id === id); Object.assign(r, { n, t, ing: d.ing, st }); } else { id = 'u' + Date.now(); S.myr.push({ id, n, t, ing: d.ing, st, d: dk() }); } ui.rd = null; ui.kcFor = null; save(); award(); go('recipe-' + id); },
      rdel: () => { if (ui.rdel !== v) { ui.rdel = v; render(); return; } S.myr = (S.myr || []).filter(x => x.id !== v); ui.rdel = null; save(); go('food'); },
      rshare: async () => { const r = findR(v), m = ui.kcFor === v ? ui.kc / rMac(r).k : 1, M = rMac(r, m), F = allFoods(); const txt = `${r.n}\n${rnd(M.k)} ${T('ккал')} · ${T('Б')} ${rnd(M.p)} · ${T('Ж')} ${rnd(M.f)} · ${T('У')} ${rnd(M.c)}\n\n${r.ing.map(([i, g]) => `• ${(F[i] || ['?'])[0]} — ${rnd(g * m)} ${T('г')}`).join('\n')}\n\n${r.st.map((x, k) => `${k + 1}. ${x}`).join('\n')}\n\n— ${T('Somi')}`; try { if (navigator.share) { await navigator.share({ title: r.n, text: txt }); return; } } catch (e) { return; } try { await navigator.clipboard.writeText(txt); toast(T('Рецепт скопирован — вставь в сообщение')); } catch (e) { toast(T('Не получилось поделиться')); } },
      dgoal: () => { S.set.dgoal = +v; save(); render(); },
      mini: () => startMini(),
      yoga: () => startYoga(v),
      rvq: () => { const [k, oi, ok] = v.split('|').map(Number); S.rv = S.rv || {}; const day = S.rv[dk()] = S.rv[dk()] || {}; if (day[k] != null) return; day[k] = oi; if (oi === ok) { S.rvp = (S.rvp || 0) + 1; } Object.keys(S.rv).filter(x => x < dk(addDays(new Date(), -7))).forEach(x => delete S.rv[x]); save(); award(); render(); },
      obsty: () => { ui.ob.sty = Object.assign({ cali: true, yoga: true, core: true, int: 'mid', warm: 'mid' }, ui.ob.sty || {}); styleSet(ui.ob.sty, b.dataset.k, v); render(); },
      sty: () => { S.prof.sty = mySty(); styleSet(S.prof.sty, b.dataset.k, v); save(); render(); },
      celok: () => { ui.cel.shift(); render(); },
      celtier: () => { S.prof.sty = mySty(); S.prof.sty.int = TIERK[+v]; save(); ui.cel.shift(); toast(T`Новый уровень: ${T(LVLN[+v])}`); render(); },
      celshare: async () => { const c = ui.cel[0], txt = `${c.t} — ${c.sub}`; try { if (navigator.share) await navigator.share({ text: txt }); else { await navigator.clipboard.writeText(txt); toast(T('Скопировано')); } } catch (e) { } },
      story: () => { S.kn = S.kn || {}; if (!S.kn[v]) { S.kn[v] = 1; save(); setTimeout(() => award(), 0); } },
      quiz: () => { const [lid, qi, oi] = v.split('|'); ui.qa = ui.qa || {}; ui.qa[lid] = ui.qa[lid] || {}; ui.qa[lid][qi] = +oi; const qs = D.QUIZ[lid]; if (qs.every((q, k) => ui.qa[lid][k] === q[2])) { S.quiz = S.quiz || {}; if (!S.quiz[lid]) { S.quiz[lid] = 1; save(); toast(T('Знание закреплено')); award(); } } render(); },
      balsave: () => { const el = $('#balIn'), n = parseFloat((el && el.value || '').replace(',', '.')); if (!isFinite(n) || n < 1 || n > 3600) { toast(T('Введи секунды: от 1 до 3600')); return; } S.bal = (S.bal || []).filter(f => f.d !== dk()).concat([{ d: dk(), v: Math.round(n) }]); save(); toast(T('Записано')); award(); render(); },
      flexsave: () => { const el = $('#flexIn'), n = parseFloat((el && el.value || '').replace(',', '.')); if (!isFinite(n) || n < -40 || n > 80) { toast(T('Введи число от −40 до 80 см')); return; } S.flex = (S.flex || []).filter(f => f.d !== dk()).concat([{ d: dk(), v: Math.round(n) }]); save(); toast(T('Записано')); render(); },
      selfie: () => pickPhoto('selfie'), bodyphoto: () => pickPhoto('body'),
      pdel: async () => { if (ui.pdel !== v) { ui.pdel = v; fillPhotos(); return; } ui.pdel = null; await photoDel(v); fillPhotos(); },
      hideinst: () => { S.set.hideInstall = true; save(); render(); },
      wdrop: () => { W = null; saveW(); render(); },
      wday: () => { const p = S.prof, cur = (p.wdays && p.wdays.length ? p.wdays : trainDays()).slice(), d = +v, i = cur.indexOf(d); if (i >= 0) { if (cur.length <= 2) return toast(T('Минимум 2 тренировки в неделю')); cur.splice(i, 1); } else { if (cur.length >= 5) return toast(T('Максимум 5 тренировок в неделю — мышцам нужен отдых')); cur.push(d); } cur.sort(); p.wdays = cur; p.days = cur.length; save(); render(); },
      obfix: () => { ui.ob[b.dataset.k] = b.dataset.k === 'target' ? +v : v; if (ui.ob.goal === 'cut' && ui.ob.target >= ui.ob.w) ui.ob.target = Math.max(Math.round(ui.ob.w * .92), Math.ceil(18.5 * (ui.ob.h / 100) ** 2)); if (ui.ob.goal === 'bulk' && ui.ob.target <= ui.ob.w) ui.ob.target = Math.round(ui.ob.w * 1.08); render(); },
      obprev: () => { ui.obStep--; render(); }, replan: () => { S.skipOnb = false; save(); ui.ob = null; ui.obStep = 0; location.hash = 'onb'; render(); }, obskip: () => { const o = ui.ob || {}; ui.ob = Object.assign({ name: '', goal: 'keep', sex: 'm', age: 30, h: 178, w: 75, target: 75, exp: 'new', days: 3, mins: 15, inv: [], lim: [], why: '' }, o, { goal: 'keep', target: o.w || 75 }); S.skipOnb = true; finishOnb(); },
      obnext: () => { if (ui.obStep === 2 && ui.ob.goal !== 'keep' && ui.ob.goal !== 'yoga') { const c = goalCheck(ui.ob.goal, ui.ob.w, ui.ob.h, ui.ob.target); if (c.err) { render(); toast(T('Сначала исправь цель — подсказка на экране')); return; } } if (ui.obStep === 1 && ui.ob.goal === 'cut' && ui.ob.target >= ui.ob.w) ui.ob.target = Math.round(ui.ob.w * .9); if (ui.obStep === 1 && ui.ob.goal === 'bulk' && ui.ob.target <= ui.ob.w) ui.ob.target = Math.round(ui.ob.w * 1.08); if (ui.obStep >= 5) finishOnb(); else { ui.obStep++; render(); $('#scr').scrollTop = 0; } },
      start: () => startWorkout(+v), quit: () => { const doneSets = Object.values(W.log).reduce((a, x) => a + x.length, 0); if (doneSets && !W.quitAsk) { W.quitAsk = true; render(); return; } W = null; saveW(); go('today'); }, quitno: () => { W.quitAsk = false; render(); }, quitsave: () => { W.done = true; W.run = false; W.quitAsk = false; render(); }, skip: () => { if (cur().k === 'ex' && cur().sec && W.run) { W.run = false; logSet(Math.max(1, rnd(cur().sec - W.left))); } else stepNext(); },
      addrest: () => { W.end += 15000; W.left += 15; render(); }, setdone: () => { W.stage = 'log'; render(); },
      rep: () => { W.reps = clamp(W.reps + +v, 0, 200); render(); }, logreps: () => logSet(W.reps),
      tgo: () => { W.left = cur().sec; W.end = Date.now() + W.left * 1000; W.run = true; beep(880, .08); render(); },
      tpause: () => { if (W.run) { W.left = (W.end - Date.now()) / 1000; W.run = false; } else { W.end = Date.now() + W.left * 1000; W.run = true; } render(); },
      feel: () => { W.feel = v; const ups = feelMsg(v); if (v === 'easy') setTimeout(() => toast(T('Легко? Отлично. В следующий раз — ступень выше. Справишься.')), 50); const dn = downs(); W.msg = ups.length ? T('Повышаем: ') + ups.map(([sl, id]) => sl ? D.EX[id].n : D.EX[id].n + T(' +5 с')).join(', ') + '.' : dn.length ? T('Упростим: ') + dn.map(sl => { const l = ladder(sl), i = clamp(S.lv[sl] || 0, 0, l.length - 1); return D.EX[l[Math.max(0, i - 1)]].n; }).join(', ') + T(' — сначала добьём технику.') : v === 'hard' ? T('Оставим ту же нагрузку — закрепим технику.') : T('Отлично, продолжаем по плану.'); render(); },
      finish: () => finishWorkout(),
      mus: () => { ui.mus = v; render(); }, bseg: () => { ui.bseg = v; render(); }, exf: () => { ui.exf = v; render(); },
      lessondone: () => { if (!S.lessons.includes(v)) { S.lessons.push(v); S.lessonsAt = S.lessonsAt || {}; S.lessonsAt[v] = dk(); } save(); award(); render(); },
      fday: () => { const nd = dk(addDays(pd(ui.fd), +v)); if (nd > dk()) return toast(T('Будущие дни заполнять нельзя — только сегодня и прошлые')); ui.fd = nd; ui.sel = null; render(); },
      water: () => { const d = route() === 'food' ? ui.fd : dk(); S.water[d] = Math.max(0, (S.water[d] || 0) + +v); save(); render(); },
      meal: () => { ui.meal = v; render(); }, fsel: () => { ui.sel = +v; const r = $('#fres'); if (r) r.innerHTML = foodRes(); },
      fcancel: () => { ui.sel = null; const r = $('#fres'); if (r) r.innerHTML = foodRes(); },
      fadd: () => { const f = allFoods()[ui.sel], g = rnd(num(($('#fg') || {}).value)); if (!f) return; if (!g || g < 1 || g > 2000) return toast(T('Вес порции — от 1 до 2000 г')); const q = g / 100; (S.food[ui.fd] = S.food[ui.fd] || []).push({ n: f[0], g, m: ui.meal, k: f[1] * q, p: f[2] * q, f: f[3] * q, c: f[4] * q }); ui.sel = null; ui.q = ''; save(); render(); },
      fdel: () => { S.food[ui.fd].splice(+v, 1); save(); render(); },
      cfood: () => { const n = ($('#cN').value || '').trim().slice(0, 40), vals = ['cK', 'cP', 'cF', 'cC'].map(i => num($('#' + i).value) || 0), [k, pp, ff, cc] = vals;
        if (!n) return toast(T('Напиши название продукта')); if (!k) return toast(T('Укажи калории на 100 г'));
        if (vals.some(x => x < 0)) return toast(T('Отрицательных значений не бывает'));
        if (k > 900) return toast(T('Больше 900 ккал на 100 г не бывает — даже у масла 899'));
        if (pp + ff + cc > 100) return toast(T('Белки + жиры + углеводы не могут быть больше 100 г на 100 г продукта'));
        const calc = pp * 4 + ff * 9 + cc * 4; if ((pp || ff || cc) && Math.abs(calc - k) > Math.max(40, k * .3)) return toast(`${T`Не сходится: по БЖУ выходит ~${rnd(calc)} ккал, а указано ${k}. Проверь цифры на упаковке`}`);
        if (allFoods().some(f => f[0].toLowerCase() === n.toLowerCase())) return toast(T('Продукт с таким названием уже есть')); S.custom.push([n, ...vals]); ui.q = n; save(); render(); },
      rf: () => { ui.rf = v; render(); },
      ate: () => { const r = findR(v), M = rMac(r, ui.kc / rMac(r).k); (S.food[ui.fd] = S.food[ui.fd] || []).push({ n: r.n, g: 0, m: ui.meal, k: M.k, p: M.p, f: M.f, c: M.c }); save(); go('food'); },
      toshop: () => { const r = findR(v), m = ui.kc / rMac(r).k; r.ing.forEach(([i, g]) => { const n = allFoods()[i][0], ex = S.shop.find(x => (x.fi === i || x.n === n) && !x.done); if (ex) ex.g += g * m; else S.shop.push({ n, fi: i, g: g * m, done: false }); }); save(); go('shop'); },
      shopclear: () => { S.shop = S.shop.filter(x => !x.done); save(); render(); },
      wsave: () => { const raw = ($('#wIn') || {}).value, w = R1(num(raw)); if (!raw || !raw.trim()) return toast(T('Введи вес в килограммах, например 84,2')); if (!w || w < 30 || w > 300) return toast(`${T`«${raw}» не похоже на вес в кг. Пример: 84,2`}`); const prev = [...S.wt].sort((a, b) => a.d < b.d ? 1 : -1)[0]; if (prev && Math.abs(w - prev.w) / prev.w > .04 && ui.wAsk !== w) { ui.wAsk = w; render(); return; } ui.wAsk = null; S.wt = S.wt.filter(x => x.d !== dk()); S.wt.push({ d: dk(), w }); save(); render(); toast(T('Записал: ') + w + T(' кг')); },
      wyes: () => { const w = ui.wAsk; S.wt = S.wt.filter(x => x.d !== dk()); S.wt.push({ d: dk(), w }); ui.wAsk = null; save(); render(); toast(T('Записал: ') + w + T(' кг')); }, wno: () => { ui.wAsk = null; render(); const i = $('#wIn'); if (i) i.focus(); },
      msave: () => { const o = { d: dk() }; let any = false, bad = false; ['waist', 'chest', 'hips'].forEach(k => { const raw = ($('#m-' + k) || {}).value, x = num(raw); if (!raw) return; if (!x || x < 40 || x > 250) bad = true; else { o[k] = R1(x); any = true; } }); if (bad) return toast(T('Замеры — в сантиметрах, от 40 до 250. Пример: 92,5')); if (!any) return toast(T('Заполни хотя бы один замер')); S.meas = S.meas.filter(x => x.d !== o.d); S.meas.push(o); save(); render(); },
      usetdee: () => { S.tdee = +v; save(); render(); },
      tt: () => { if (TM.done) tBuild(); if (TM.run) { TM.left = (TM.end - Date.now()) / 1000; TM.run = false; } else { TM.end = Date.now() + TM.left * 1000; TM.run = true; beep(880, .08); } render(); },
      treset: () => { tBuild(); render(); }, tpre: () => { TM.pre = +v; TM.cfg = PRE[+v].slice(1); tBuild(); render(); },
      bstart: () => bStart(v), bair: () => { if (B && B.ph === 'hold') { B.holds.push((performance.now() - B.t0) / 1000); bPhase('recover'); } }, bend: () => { try { speechSynthesis.cancel(); } catch (e) { } B = null; render(); },
      pset: () => { const k = b.dataset.k; S.prof[k] = b.dataset.n ? +v : v; if (k === 'goal') replan(); if (k === 'days') S.prof.wdays = null; save(); render(); },
      pfix: () => { const k = b.dataset.k; S.prof[k] = k === 'target' ? +v : v; replan(); save(); render(); toast(T('Цель обновлена, план пересчитан')); },
      ptog: () => { const arr = S.prof[b.dataset.k], i = arr.indexOf(v); if (i < 0) arr.push(v); else arr.splice(i, 1); save(); render(); },
      lv: () => { const sl = b.dataset.k, l = ladder(sl).length; S.lv[sl] = clamp(clamp(S.lv[sl] || 0, 0, l - 1) + +v, 0, Math.max(0, l - 1)); save(); render(); },
      export: () => { try { const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }), u = URL.createObjectURL(blob), l = document.createElement('a'); l.href = u; l.download = 'forma-' + dk() + '.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); } catch (e) { } },
      newch: () => { S.chStart = dk(); save(); go('today'); },
      reset: () => { ui.resetAsk = true; render(); }, resetno: () => { ui.resetAsk = false; render(); },
      resetyes: () => { try { localStorage.removeItem(KEY); localStorage.removeItem(WKEY); } catch (e) { } S = blank(); ui.resetAsk = false; W = null; location.hash = 'onb'; render(); }
    };
    if (A[a]) A[a]();
    if (['water', 'fadd', 'ate', 'wsave', 'wyes', 'dgoal'].includes(a)) setTimeout(() => award(), 1600);
  });
  document.addEventListener('input', ev => {
    const t = ev.target, d = t.dataset;
    if (d.grat && W) { W.grat = t.value; saveW(); return; }
    if (d.ob) { ui.ob[d.ob] = (d.ob === 'name' || d.ob === 'why') ? t.value : +t.value; const el = $('#ob-' + d.ob); if (el) el.textContent = t.value + (d.u || ''); const ck = $('#obchk'); if (ck && ui.ob.goal !== 'keep') ck.innerHTML = chkHtml(goalCheck(ui.ob.goal, ui.ob.w, ui.ob.h, ui.ob.target), 'obfix'); }
    else if (d.rd && ui.rd) { ui.rd[d.rd] = t.value; }
    else if (d.rdg != null && ui.rd) { ui.rd.ing[+d.rdg][1] = Math.round(num(t.value)) || 0; $('#rdM').innerHTML = rdMac(); }
    else if (t.id === 'rdQ') { ui.rq = t.value; $('#rdR').innerHTML = rdRes(); }
    else if (t.id === 'fq') { ui.q = t.value; ui.sel = null; $('#fres').innerHTML = foodRes(); }
    else if (d.kc) { ui.kc = +t.value; const r = findR(ui.kcFor), m = ui.kc / rMac(r).k, M = rMac(r, m); $('#kcv').textContent = ui.kc; $('#kcm').innerHTML = `<span>${T`Б`} <b>${rnd(M.p)}</b> ${T`г`}</span><span>${T`Ж`} <b>${rnd(M.f)}</b> ${T`г`}</span><span>${T`У`} <b>${rnd(M.c)}</b> ${T`г`}</span>`; $('#kci').innerHTML = r.ing.map(([i, g]) => `<div class="row"><span>${esc((allFoods()[i] || ['?'])[0])}</span><b class="num">${T`${rnd(g * m)} г`}</b></div>`).join(''); }
    else if (d.tc != null) { const i = +d.tc, MX = [60, 600, 600, 50], MN = [0, 5, 0, 1], x = parseInt(t.value); TM.cfg[i] = clamp(isNaN(x) ? MN[i] : x, MN[i], MX[i]); if (x > MX[i]) { t.value = MX[i]; toast([T('Подготовка'), T('Работа'), T('Отдых'), T('Раунды')][i] + T(': максимум ') + MX[i]); } if (!TM.run) { tBuild(); tPaint(); } }
  });
  document.addEventListener('change', ev => {
    const t = ev.target, d = t.dataset;
    if (d.prof) {
      if (d.str) { S.prof[d.prof] = d.prof === 'name' ? t.value.trim().slice(0, 30) : t.value; if (d.prof === 'sex') replan(); save(); return; }
      const LIM = { age: [16, 80, T('Возраст')], h: [140, 220, T('Рост')], target: [35, 250, T('Цель')] }[d.prof], x = num(t.value);
      if (!x || x < LIM[0] || x > LIM[1]) { toast(`${T`${LIM[2]}: допустимо от ${LIM[0]} до ${LIM[1]}. Оставил прежнее значение.`}`); t.value = S.prof[d.prof]; return; }
      S.prof[d.prof] = d.prof === 'target' ? R1(x) : Math.round(x); if (d.prof === 'target') replan(); save(); render();
    }
    else if (d.shop != null) { S.shop[+d.shop].done = t.checked; save(); render(); }
    else if (d.vc) { S.set.voiceURI = t.value; save(); say(T('Приседания. Колени смотрят туда же, куда носки.'), true); }
    else if (d.bsafe) { ui.bsafe = t.checked; render(); }
  });
  document.addEventListener('keydown', ev => { if (ev.code === 'Space' && B && B.ph === 'hold' && route() === 'breath') { ev.preventDefault(); B.holds.push((performance.now() - B.t0) / 1000); bPhase('recover'); } });

  lastRoute = route(); render();
  try { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js'); } catch (e) { }
})();
