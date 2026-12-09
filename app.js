/* Форма — приложение. Всё хранится на телефоне (localStorage). */
(function () {
  'use strict';
  const D = window.D;
  const $ = s => document.querySelector(s);
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const dk = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const pd = s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c); };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const MON = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const WD = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
  const WDS = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  const fd = d => `${d.getDate()} ${MON[d.getMonth()]}`;
  const R1 = v => Math.round(v * 10) / 10;
  const rnd = Math.round;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mmss = s => { s = Math.max(0, Math.ceil(s)); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); };
  const P = '#ff4b2b', SC = '#ffa48f';

  /* ---------- хранение ---------- */
  const KEY = 'forma2';
  const blank = () => ({ v: 2, prof: null, lv: { legs: 0, hinge: 0, push: 0, pull: 0, core: 0, arms: 0, cardio: 0 }, tsec: {}, hist: [], wt: [], meas: [], food: {}, water: {}, custom: [], shop: [], lessons: [], breath: [], set: { voice: true }, tdee: null, chStart: null });
  function load() { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && v.v === 2) return Object.assign(blank(), v); } catch (e) { } return blank(); }
  let S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  const ui = { fd: dk(), q: '', sel: null, meal: 'Завтрак', rf: 'all', bseg: 'map', mus: 'quads', exf: 'legs', ob: null, obStep: 0, resetAsk: false, msg: '' };

  /* ---------- звук и голос ---------- */
  let ac = null;
  function beep(f = 880, d = .12) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(.25, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d); o.start(); o.stop(ac.currentTime + d); } catch (e) { } }
  function say(t) { if (!S.set.voice) return; try { const u = new SpeechSynthesisUtterance(t); u.lang = 'ru-RU'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { } }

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
    (e.s || []).forEach(m => { col[m] = SC; }); (e.p || []).forEach(m => { col[m] = P; });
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
  const SH = { f: [['delts', 'e', 64, 80, 11, 12], ['chest', 'p', 'M70 78 Q85 73 99 80 L99 108 Q84 115 72 104 Z'], ['biceps', 'e', 53, 113, 7, 17], ['forearms', 'e', 45, 160, 6, 20], ['abs', 'r', 88, 114, 24, 70], ['obliques', 'p', 'M72 116 L85 119 L85 180 L76 186 Q69 150 72 116 Z'], ['quads', 'e', 84, 262, 12, 38], ['calves', 'e', 81, 340, 6, 24]], b: [['traps', 'p', 'M80 66 Q100 57 120 66 L112 100 L100 112 L88 100 Z'], ['delts', 'e', 64, 80, 11, 12], ['lats', 'p', 'M71 92 L97 112 L97 150 Q81 160 72 140 Z'], ['triceps', 'e', 53, 113, 7, 17], ['forearms', 'e', 45, 160, 6, 20], ['lowerback', 'r', 90, 150, 20, 40], ['glutes', 'e', 86, 213, 15, 16], ['hamstrings', 'e', 84, 268, 11, 34], ['calves', 'e', 83, 336, 9, 22]] };
  const MID = ['abs', 'lowerback', 'traps'];
  function shp(s, fill) { const [id, t] = s, a = `data-act="mus" data-v="${id}" style="fill:${fill(id)};cursor:pointer"`; if (t === 'e') return `<ellipse cx="${s[2]}" cy="${s[3]}" rx="${s[4]}" ry="${s[5]}" ${a}/>`; if (t === 'r') return `<rect x="${s[2]}" y="${s[3]}" width="${s[4]}" height="${s[5]}" rx="7" ${a}/>`; return `<path d="${s[2]}" ${a}/>`; }
  const SIL = '<circle cx="100" cy="32" r="17"/><rect x="92" y="46" width="16" height="14"/><path d="M64 70 Q100 60 136 70 L140 120 Q132 170 128 200 L72 200 Q68 170 60 120 Z"/><path d="M72 195 L128 195 L132 226 L68 226 Z"/>', LIMB = '<path d="M64 72 Q47 80 46 120 L41 176 Q39 200 37 214 L50 216 Q54 190 58 170 L66 120 Z"/><path d="M70 220 Q65 280 73 320 L75 382 L92 382 L94 320 Q100 270 99 225 Z"/>';
  function fig(v, fill, dx) { const side = SH[v].filter(s => !MID.includes(s[0])), mid = SH[v].filter(s => MID.includes(s[0])), m = side.map(s => shp(s, fill)).join(''); return `<g transform="translate(${dx} 0)"><g fill="var(--sil)">${SIL}${LIMB}<g transform="translate(200 0) scale(-1 1)">${LIMB}</g></g>${m}<g transform="translate(200 0) scale(-1 1)">${m}</g>${mid.map(s => shp(s, fill)).join('')}</g>`; }
  const bodyMap = fill => `<svg viewBox="0 0 420 390" width="100%" role="img" aria-label="Карта мышц, спереди и сзади">${fig('f', fill, 0)}${fig('b', fill, 220)}</svg>`;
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
  function needs(id) { const e = D.EX[id]; if (e.eq && !e.eq.some(q => inv().has(q))) return 'нужно: ' + e.eq.map(q => (D.INV.find(i => i[0] === q) || [q, q])[1].toLowerCase()).join(' или '); if (e.av && e.av.some(a => limits().has(a))) return 'не рекомендуем при твоих ограничениях'; return ''; }
  const ladder = slot => (D.LAD[slot] || []).filter(avail);
  function pick(slot) { const l = ladder(slot); if (!l.length) return null; return l[clamp(S.lv[slot] || 0, 0, l.length - 1)]; }
  function targets() {
    const p = S.prof, w = curW();
    const bmr = 10 * w + 6.25 * p.h - 5 * p.age + (p.sex === 'm' ? 5 : -161);
    const act = { 2: 1.375, 3: 1.45, 4: 1.55, 5: 1.6 }[p.days] || 1.45;
    const tdee = S.tdee || bmr * act;
    const adj = p.goal === 'cut' ? .8 : p.goal === 'bulk' ? 1.1 : 1;
    const k = Math.round(tdee * adj / 10) * 10;
    const ref = bmi(w) >= 30 ? 25 * (p.h / 100) ** 2 : w;
    const pr = Math.round(ref * (p.goal === 'cut' ? 2 : p.goal === 'bulk' ? 1.8 : 1.6)), f = Math.round(ref * .8), c = Math.max(60, Math.round((k - pr * 4 - f * 9) / 4));
    return { k, p: pr, f, c, bmr: rnd(bmr), tdee: rnd(tdee), water: Math.round(w * 30 / 250) * 250 };
  }
  function stages() {
    const p = S.prof, start = p.w, tg = p.target || start, out = [];
    if (p.goal === 'cut' && tg < start) {
      const rate = Math.min(1, start * .0075);
      const first = Math.max(tg, R1(start - Math.min(6, start * .05)));
      out.push({ n: 'Мягкий старт', from: start, to: first, rate: rate * .8, d: 'Привычка, техника, первые килограммы' });
      if (first > tg) { const mid = Math.max(tg, R1(first - 12)); out.push({ n: 'Сушка', from: first, to: mid, rate, d: 'Основное снижение без потери мышц' }); if (mid > tg) out.push({ n: 'Сушка, часть 2', from: mid, to: tg, rate: rate * .85, d: 'Темп медленнее — тело ближе к цели' }); }
      out.push({ n: 'Удержание', from: tg, to: tg, rate: 0, d: 'Закрепляем вес и строим мышцы' });
    } else if (p.goal === 'bulk' && tg > start) {
      const r1 = p.exp === 'new' ? .25 : .15, first = Math.min(tg, R1(start + (p.exp === 'new' ? 5 : 3)));
      out.push({ n: 'Новичковый набор', from: start, to: first, rate: r1, d: 'Самый быстрый рост силы и мышц' });
      if (first < tg) out.push({ n: 'Набор', from: first, to: tg, rate: r1 * .6, d: 'Медленнее, зато качественно' });
      out.push({ n: 'Подсушка', from: tg, to: tg, rate: 0, d: 'Проявить рельеф' });
    } else out.push({ n: 'Рекомпозиция', from: start, to: start, rate: 0, d: 'Вес почти тот же, мышц больше, жира меньше' });
    out.forEach(s => { s.weeks = s.rate ? Math.abs(s.to - s.from) / s.rate : 12; });
    return out;
  }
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
    return { tdee: Math.round((avg - (last.v - first.v) * 7700 / days) / 10) * 10, days: rnd(days), logged: logged.length, avg: rnd(avg) };
  }

  /* ---------- сборка тренировки ---------- */
  const trainDays = () => DAYS[S.prof.days] || DAYS[3];
  function dayIdx(d = new Date()) { const dd = trainDays(), i = dd.indexOf(d.getDay()); if (i < 0) return -1; const wk = Math.floor((d - pd(S.chStart || dk())) / (7 * 864e5)); return i + Math.max(0, wk) * dd.length; }
  function template(idx) {
    const p = S.prof; let slots;
    if (p.days <= 3) slots = ['legs', 'push', 'hinge', 'pull', 'core'];
    else slots = idx % 2 === 0 ? ['push', 'pull', 'arms', 'core'] : ['legs', 'hinge', 'calves', 'core'];
    if (p.goal === 'bulk' && p.days <= 3 && p.mins >= 25) slots.push('arms');
    if (p.goal === 'cut') slots.push('cardio');
    return slots;
  }
  function buildWorkout(idx) {
    const p = S.prof, sets = p.mins <= 15 ? 2 : p.mins <= 25 ? 3 : 4;
    const [lo, hi, rest] = p.goal === 'cut' ? [12, 15, 40] : p.goal === 'bulk' ? [8, 12, 75] : [10, 12, 60];
    let slots = template(Math.max(0, idx)); if (p.mins <= 15) slots = slots.slice(0, 4);
    const items = [];
    slots.forEach(sl => {
      const id = sl === 'calves' ? 'calf' : pick(sl); if (!id || items.some(x => x.id === id)) return;
      const e = D.EX[id], it = { id, slot: sl, sets: sl === 'cardio' ? Math.max(2, sets - 1) : sets, rest: sl === 'cardio' ? 30 : rest };
      if (e.type === 'time') it.sec = S.tsec[id] || (sl === 'cardio' ? 30 : 30 + 5 * clamp(S.lv[sl] || 0, 0, 6)); else { it.lo = lo; it.hi = hi; }
      items.push(it);
    });
    const name = p.days <= 3 ? 'Всё тело' : (Math.max(0, idx) % 2 === 0 ? 'Верх тела' : 'Низ тела');
    const warm = ['march', 'circles', 'goodmorning', 'chairsquat'].map(id => ({ id, sec: 30 }));
    const cool = ['fold', 'child', 'hipflex', 'chest'].map(id => ({ id, sec: 30 }));
    const est = Math.round((warm.length * 30 + cool.length * 30 + items.reduce((s, it) => s + it.sets * ((it.sec || it.hi * 3) + it.rest), 0)) / 60);
    return { name, items, warm, cool, est };
  }

  /* ---------- маршрутизация ---------- */
  const TABS = [['today', 'Сегодня', '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'], ['train', 'Тренировки', '<path d="M3 10v4M6 8v8M18 8v8M21 10v4M6 12h12"/>'], ['body', 'Тело', '<circle cx="12" cy="5" r="2.5"/><path d="M12 8v7M8 10l4 2 4-2M9 21l3-6 3 6"/>'], ['food', 'Питание', '<path d="M7 3v8a2 2 0 0 0 4 0V3M9 11v10M16 3c-2 2-2 6 0 8v10"/>'], ['prog', 'Прогресс', '<path d="M4 19l5-6 4 3 7-9"/><path d="M15 7h5v5"/>']];
  const TABOF = { today: 'today', settings: 'today', train: 'train', timer: 'train', breath: 'train', body: 'body', ex: 'body', lesson: 'body', food: 'food', recipe: 'food', shop: 'food', prog: 'prog' };
  const route = () => { const h = location.hash.slice(1) || 'today'; return S.prof ? h : 'onb'; };
  const go = r => { if (location.hash.slice(1) === r) render(); else location.hash = r; };
  function render() {
    const r = route(), base = r.split('-')[0], scr = $('#scr');
    const hideTabs = r === 'onb' || r === 'player';
    $('#tabs').style.display = hideTabs ? 'none' : '';
    if (!hideTabs) $('#tabs').innerHTML = TABS.map(([k, t, ic]) => `<button class="${TABOF[base] === k ? 'on' : ''}" data-act="go" data-v="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic}</svg>${t}</button>`).join('');
    const V = { onb: vOnb, today: vToday, settings: vSettings, train: vTrain, player: vPlayer, timer: vTimer, breath: vBreath, body: vBody, ex: vEx, lesson: vLesson, food: vFood, recipe: vRecipe, shop: vShop, prog: vProg };
    scr.innerHTML = (V[base] || vToday)(r.slice(base.length + 1));
  }
  let lastRoute = '';
  window.addEventListener('hashchange', () => { const r = route(); if (r !== lastRoute) { $('#scr').scrollTop = 0; lastRoute = r; } render(); });
  const back = (to, t = 'Назад') => `<button class="back" data-act="back" data-v="${to}">← ${t}</button>`;
  function ring(v, t, col, lab, unit = '') { const r = 26, C = 2 * Math.PI * r, f = t ? Math.min(1, v / t) : 0; return `<div style="text-align:center"><svg width="66" height="66" viewBox="0 0 66 66" aria-hidden="true"><circle cx="33" cy="33" r="${r}" fill="none" stroke="var(--soft)" stroke-width="7"/><circle cx="33" cy="33" r="${r}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - f)).toFixed(1)}" transform="rotate(-90 33 33)"/><text x="33" y="37" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">${Math.round(f * 100)}%</text></svg><div class="lbl num">${rnd(v)}/${rnd(t)}${unit}</div><div class="lbl">${lab}</div></div>`; }
  const dayFood = d => S.food[d] || [];
  const sumFood = d => dayFood(d).reduce((s, x) => ({ k: s.k + x.k, p: s.p + x.p, f: s.f + x.f, c: s.c + x.c }), { k: 0, p: 0, f: 0, c: 0 });
  const workedOn = d => S.hist.some(h => dk(new Date(h.t)) === d);
  function streak() { let n = 0, d = new Date(); if (!workedOn(dk(d)) && !isTrainDay(d)) d = addDays(d, -1); for (let i = 0; i < 400; i++) { const k = dk(d); if (workedOn(k)) n++; else if (isTrainDay(d) && k !== dk()) break; d = addDays(d, -1); if (S.chStart && dk(d) < S.chStart) break; } return n; }
  const isTrainDay = (d = new Date()) => trainDays().includes(d.getDay());

  /* ---------- анкета ---------- */
  const GOALS = [['cut', 'Похудеть', 'Сушка без потери мышц'], ['keep', 'Подтянуться', 'Вес тот же, тело крепче'], ['bulk', 'Набрать массу', 'Больше мышц и силы']];
  const LIMS = [['knees', 'Колени'], ['back', 'Спина'], ['shoulders', 'Плечи'], ['impact', 'Без прыжков']];
  function vOnb() {
    const o = ui.ob || (ui.ob = { name: '', goal: 'cut', sex: 'm', age: 30, h: 178, w: 85, target: 78, exp: 'new', days: 3, mins: 25, inv: [], lim: [] });
    const s = ui.obStep, steps = 6;
    const head = `<div class="lbl" style="margin-top:8px">Шаг ${s + 1} из ${steps}</div><div class="bar" style="margin:6px 0 16px"><i style="width:${(s + 1) / steps * 100}%"></i></div>`;
    let h = '';
    if (s === 0) h = `<h1>Привет! Это «Форма»</h1><p class="mute">Домашний тренер, который объясняет, что ты делаешь и зачем. Ответь на несколько вопросов — соберу план тренировок и питания под тебя.</p><label class="lbl" for="obName">Как тебя зовут?</label><input id="obName" data-ob="name" value="${esc(o.name)}" placeholder="Имя" autocomplete="given-name"><h2 style="margin-top:18px">Какая цель?</h2><div style="display:grid;gap:10px">${GOALS.map(([k, t, d]) => `<button class="card" data-act="obset" data-k="goal" data-v="${k}" style="text-align:left;margin:0;border-width:2px;border-color:${o.goal === k ? 'var(--acc)' : 'var(--line)'}"><b style="font-size:16px">${t}</b><div class="lbl">${d}</div></button>`).join('')}</div>`;
    if (s === 1) h = `<h1>О тебе</h1><div class="seg">${[['m', 'Мужчина'], ['f', 'Женщина']].map(([k, t]) => `<button class="${o.sex === k ? 'on' : ''}" data-act="obset" data-k="sex" data-v="${k}">${t}</button>`).join('')}</div>${[['age', 'Возраст', 16, 80, ''], ['h', 'Рост', 140, 210, ' см'], ['w', 'Вес сейчас', 40, 200, ' кг']].map(([k, l, a, b, u]) => `<div class="card"><div class="row"><span class="lbl">${l}</span><span class="big num" id="ob-${k}">${o[k]}${u}</span></div><input type="range" min="${a}" max="${b}" value="${o[k]}" data-ob="${k}" data-u="${u}" style="accent-color:var(--acc);padding:0;border:0;background:none" aria-label="${l}"></div>`).join('')}`;
    if (s === 2) { const ideal = R1(24 * (o.h / 100) ** 2); if (o.goal === 'keep') o.target = o.w; h = `<h1>Цель по весу</h1><p class="mute">Ориентир для твоего роста — около ${ideal} кг (ИМТ 24). Можно поставить свою цель.</p><div class="card"><div class="row"><span class="lbl">Хочу весить</span><span class="big num" id="ob-target">${o.target} кг</span></div><input type="range" min="40" max="200" value="${o.target}" data-ob="target" data-u=" кг" style="accent-color:var(--acc);padding:0;border:0;background:none" aria-label="Целевой вес"></div>${o.w / ((o.h / 100) ** 2) >= 35 ? `<div class="card warnbox"><b>Совет перед стартом</b><p class="small" style="margin:6px 0 0">При большом весе начни с консультации врача — особенно если есть давление, проблемы с сердцем или суставами. План будет без прыжков и с мягким стартом.</p></div>` : ''}`; }
    if (s === 3) h = `<h1>Опыт и время</h1><h3>Опыт тренировок</h3><div class="seg">${[['new', 'Новичок'], ['some', 'Немного'], ['exp', 'Опытный']].map(([k, t]) => `<button class="${o.exp === k ? 'on' : ''}" data-act="obset" data-k="exp" data-v="${k}">${t}</button>`).join('')}</div><h3>Тренировок в неделю</h3><div class="seg">${[2, 3, 4, 5].map(k => `<button class="${o.days === k ? 'on' : ''}" data-act="obset" data-k="days" data-v="${k}" data-n="1">${k}</button>`).join('')}</div><h3>Минут на тренировку</h3><div class="seg">${[15, 25, 40].map(k => `<button class="${o.mins === k ? 'on' : ''}" data-act="obset" data-k="mins" data-v="${k}" data-n="1">${k}</button>`).join('')}</div>`;
    if (s === 4) h = `<h1>Что есть дома?</h1><p class="mute">Соберу тренировки только из того, что у тебя есть. Стул и пол есть у всех.</p><div class="gap">${D.INV.filter(i => i[0] !== 'chair').map(([k, t]) => `<button class="chip ${o.inv.includes(k) ? 'on' : ''}" data-act="obtog" data-k="inv" data-v="${k}">${t}</button>`).join('')}</div><p class="lbl" style="margin-top:12px">Ничего нет — не страшно: будет калистеника с весом тела.</p>`;
    if (s === 5) h = `<h1>Есть ограничения?</h1><p class="mute">Уберу упражнения, которые могут навредить.</p><div class="gap">${LIMS.map(([k, t]) => `<button class="chip ${o.lim.includes(k) ? 'on' : ''}" data-act="obtog" data-k="lim" data-v="${k}">${t}</button>`).join('')}</div><div class="card" style="margin-top:16px"><p class="small" style="margin:0">«Форма» — помощник, а не врач. При болях, травмах и хронических болезнях сначала посоветуйся со специалистом.</p></div>`;
    const nav = `<div class="row" style="margin-top:18px;gap:10px">${s ? '<button class="btn sec" data-act="obprev" style="flex:1">Назад</button>' : ''}<button class="btn" data-act="obnext" style="flex:2">${s === steps - 1 ? 'Собрать мой план' : 'Дальше'}</button></div>`;
    return head + h + nav;
  }
  function finishOnb() {
    const o = ui.ob, lvl = { new: [0, 0, 1, 0, 0], some: [1, 1, 2, 1, 1], exp: [3, 2, 3, 2, 2] }[o.exp];
    S.prof = { name: o.name.trim(), goal: o.goal, sex: o.sex, age: +o.age, h: +o.h, w: +o.w, target: +o.target, exp: o.exp, days: +o.days, mins: +o.mins, inv: o.inv.slice(), lim: o.lim.slice() };
    S.lv = { legs: lvl[0], hinge: lvl[1], push: lvl[2], pull: lvl[3], core: lvl[4], arms: 0, cardio: 0 };
    if (S.prof.w / ((S.prof.h / 100) ** 2) >= 32) { S.lv.legs = 0; S.lv.push = Math.min(S.lv.push, 1); }
    S.wt = [{ d: dk(), w: S.prof.w }]; S.chStart = dk(); ui.ob = null; ui.obStep = 0; save();
    location.hash = 'today';
  }

  /* ---------- сегодня ---------- */
  function vToday() {
    const p = S.prof, now = new Date(), hr = now.getHours(), fc = forecast(), t = targets(), sf = sumFood(dk()), wat = S.water[dk()] || 0;
    const greet = (hr < 5 ? 'Доброй ночи' : hr < 12 ? 'Доброе утро' : hr < 18 ? 'Добрый день' : 'Добрый вечер') + (p.name ? ', ' + esc(p.name) : '');
    const st = streak(), tday = isTrainDay(), did = workedOn(dk()), w = buildWorkout(dayIdx());
    const goalT = { cut: 'похудеть', keep: 'подтянуться', bulk: 'набрать массу' }[p.goal];
    const chDay = S.chStart ? Math.floor((pd(dk()) - pd(S.chStart)) / 864e5) + 1 : 1;
    const chDone = Array.from({ length: 30 }, (_, i) => S.chStart && workedOn(dk(addDays(pd(S.chStart), i))));
    const nextL = D.LESSONS.find(l => !S.lessons.includes(l.id));
    let h = `<div class="row" style="margin:2px 0 12px"><div><div class="lbl">${WD[now.getDay()]}, ${fd(now)}</div><h1 style="font-size:22px">${greet}!</h1></div><button class="chip" data-act="go" data-v="settings" aria-label="Настройки">⚙</button></div>`;
    const prog = fc.done ? 100 : clamp(Math.abs(curW() - fc.s.from) / (Math.abs(fc.s.to - fc.s.from) || 1) * 100, 3, 100);
    h += `<div class="card dark"><div class="lbl">Цель: ${goalT} · этап ${fc.i + 1} из ${fc.st.length} «${esc(fc.s.n)}»</div><div class="row" style="margin:6px 0"><span class="big num">${R1(curW())} → ${fc.done ? R1(curW()) : R1(fc.s.to)} кг</span><span class="chip" style="background:transparent;color:inherit;border-color:rgba(255,255,255,.3);font-size:12px">${st} ${st === 1 ? 'день' : st < 5 && st ? 'дня' : 'дней'} подряд</span></div><div class="bar" style="background:rgba(255,255,255,.18)"><i style="width:${prog}%"></i></div><div class="lbl" style="margin-top:8px">${fc.done ? esc(fc.s.d) : `Прогноз этапа: ${fd(fc.a)} — ${fd(fc.b)}${fc.rr != null ? ' · уточнён по твоему весу' : ''}`}</div></div>`;
    if (did) h += `<div class="card okbox"><b>Тренировка сегодня сделана ✓</b><p class="small" style="margin:4px 0 0">Отличная работа. Восстанавливайся: белок, вода и сон.</p></div>`;
    else if (tday) h += `<div class="card"><div class="lbl">Тренировка дня · ~${w.est} мин</div><h3 style="font-size:18px">${esc(w.name)}</h3><div class="lbl">${w.items.length} упражнений × ${w.items[0] ? w.items[0].sets : 0} подхода · ${p.inv.length ? 'с инвентарём' : 'без инвентаря'}</div><div class="grid3" style="margin:10px 0">${w.items.slice(0, 3).map(it => `<button class="thumb" data-act="go" data-v="ex-${it.id}">${exFig(it.id, 'b')}</button>`).join('')}</div><button class="btn" data-act="start" data-v="${dayIdx()}">Начать тренировку</button></div>`;
    else h += `<div class="card"><div class="lbl">Сегодня день отдыха</div><h3>Восстановление</h3><p class="small" style="margin:4px 0 10px">Мышцы растут именно сейчас. Хорошо подойдут прогулка 30 минут, растяжка или дыхание.</p><div class="row" style="gap:8px"><button class="btn sec" data-act="go" data-v="breath" style="flex:1">Дыхание</button><button class="btn sec" data-act="start" data-v="${dayIdx(addDays(now, 1)) >= 0 ? dayIdx(addDays(now, 1)) : 0}" style="flex:1">Всё равно потренироваться</button></div></div>`;
    h += `<div class="card"><div class="row" style="margin-bottom:6px"><h3 style="margin:0">Питание сегодня</h3><button class="lbl" data-act="go" data-v="food" style="color:var(--acc);font-weight:700">Добавить еду</button></div><div class="row">${ring(sf.k, t.k, 'var(--ink)', 'ккал')}${ring(sf.p, t.p, 'var(--acc)', 'белок', ' г')}${ring(wat, t.water, 'var(--rest)', 'вода', ' мл')}</div><div class="row" style="gap:8px;margin-top:10px"><button class="btn sec" data-act="water" data-v="250" style="min-height:42px">+ стакан воды</button></div></div>`;
    h += `<div class="card"><div class="row"><div><div class="lbl">Челлендж «30 дней дома»</div><b>${chDay <= 30 ? `День ${chDay} из 30` : 'Пройден! Начни новый в настройках'}</b></div><span class="tag p">${chDone.filter(Boolean).length} тренировок</span></div><div style="display:grid;grid-template-columns:repeat(15,1fr);gap:4px;margin-top:10px">${chDone.map((d, i) => `<i style="height:10px;border-radius:3px;background:${d ? 'var(--acc)' : i < chDay - 1 ? 'var(--musc)' : 'var(--soft)'}"></i>`).join('')}</div></div>`;
    h += `<div class="grid2" style="margin-bottom:12px">${[['timer', 'Таймер', 'Табата, HIIT, EMOM'], ['breath', 'Дыхание', 'Вим Хоф, 4-7-8'], ['body', 'Карта мышц', 'Что восстанавливается'], ['shop', 'Покупки', S.shop.filter(x => !x.done).length + ' в списке']].map(([r, t, d]) => `<button class="tile" data-act="go" data-v="${r}"><b>${t}</b><span class="lbl">${d}</span></button>`).join('')}</div>`;
    if (nextL) h += `<button class="card row" data-act="go" data-v="lesson-${nextL.id}" style="width:100%;text-align:left"><div><div class="lbl">Урок дня · ${nextL.min} мин</div><b>${esc(nextL.n)}</b></div><span class="chip">Читать</span></button>`;
    return h;
  }

  /* ---------- тренировки ---------- */
  function vTrain() {
    const dd = trainDays(), now = new Date();
    const week = Array.from({ length: 7 }, (_, i) => addDays(now, i - ((now.getDay() + 6) % 7)));
    let h = `<h1 style="margin-top:4px">Тренировки</h1><div class="card"><div class="lbl">Неделя</div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-top:8px;text-align:center">${week.map(d => { const k = dk(d), tr = dd.includes(d.getDay()), done = workedOn(k), td = k === dk(); return `<div><div class="lbl">${WDS[d.getDay()]}</div><div style="margin:4px auto 0;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:13px;background:${done ? 'var(--acc)' : tr ? 'var(--soft)' : 'transparent'};color:${done ? '#fff' : 'inherit'};border:${td ? '2px solid var(--ink)' : '0'}">${d.getDate()}</div></div>`; }).join('')}</div></div>`;
    const idxs = S.prof.days <= 3 ? [0] : [0, 1];
    idxs.forEach(i => {
      const w = buildWorkout(i + (dayIdx() >= 0 ? dayIdx() - (dayIdx() % idxs.length) : 0));
      h += `<div class="card"><div class="row"><div><div class="lbl">Моя программа · ~${w.est} мин</div><h3 style="margin:2px 0">${esc(w.name)}</h3></div><button class="chip on" data-act="start" data-v="${i}">Начать</button></div><div class="list">${w.items.map(it => { const e = D.EX[it.id], lad = ladder(it.slot), pos = lad.indexOf(it.id); return `<button class="row" data-act="go" data-v="ex-${it.id}" style="width:100%;text-align:left"><div class="thumb" style="width:74px;flex:none">${exFig(it.id, 'b')}</div><div style="flex:1"><b>${esc(e.n)}</b><div class="lbl">${it.sets} × ${it.sec ? it.sec + ' с' : it.lo + '–' + it.hi}${pos >= 0 && lad.length > 1 ? ` · ступень ${pos + 1} из ${lad.length}` : ''}</div></div><span class="mute">›</span></button>`; }).join('')}</div></div>`;
    });
    h += `<div class="grid2" style="margin-bottom:12px"><button class="tile" data-act="go" data-v="timer"><b>Интервальный таймер</b><span class="lbl">Табата, HIIT, EMOM, свой</span></button><button class="tile" data-act="go" data-v="breath"><b>Дыхание</b><span class="lbl">4 практики с таймером</span></button></div>`;
    const hist = S.hist.slice(-8).reverse();
    h += `<div class="card"><h3>История</h3>${hist.length ? `<div class="list">${hist.map(x => `<div class="row"><div><b>${esc(x.name)}</b><div class="lbl">${fd(new Date(x.t))} · ${x.dur} мин · ${x.sets} подходов</div></div><span class="tag">${{ hard: 'тяжело', ok: 'норм', easy: 'легко' }[x.feel] || '—'}</span></div>`).join('')}</div>` : '<div class="empty">Здесь появятся твои тренировки</div>'}</div>`;
    return h;
  }

  /* ---------- плеер тренировки ---------- */
  let W = null;
  function startWorkout(idx) {
    const w = buildWorkout(idx), seq = [];
    w.warm.forEach((x, i) => seq.push({ k: 'warm', id: x.id, sec: x.sec, n: i + 1, of: w.warm.length }));
    w.items.forEach((it, ii) => { for (let s = 1; s <= it.sets; s++) { seq.push({ k: 'ex', id: it.id, slot: it.slot, set: s, sets: it.sets, lo: it.lo, hi: it.hi, sec: it.sec, ex: ii + 1, of: w.items.length }); seq.push({ k: 'rest', sec: it.rest }); } });
    if (seq[seq.length - 1].k === 'rest') seq.pop();
    w.cool.forEach((x, i) => seq.push({ k: 'cool', id: x.id, sec: x.sec, n: i + 1, of: w.cool.length }));
    W = { name: w.name, seq, i: 0, t0: Date.now(), log: {}, stage: 'show', reps: null, run: false, left: 0, end: 0, last: null, done: false, feel: null };
    beep(660, .05); prepStep(); go('player');
  }
  const cur = () => W.seq[W.i];
  function prepStep() {
    const s = cur(); W.stage = 'show'; W.run = false;
    if (s.k === 'warm' || s.k === 'cool') { W.left = s.sec; W.end = Date.now() + s.sec * 1000; W.run = true; say((s.k === 'warm' ? 'Разминка. ' : 'Растяжка. ') + D.EX[s.id].n); }
    else if (s.k === 'rest') { W.left = s.sec; W.end = Date.now() + s.sec * 1000; W.run = true; const nx = nextEx(); say('Отдых' + (nx ? '. Дальше ' + D.EX[nx.id].n : '')); }
    else { const e = D.EX[s.id]; W.reps = W.last != null && W.lastId === s.id ? W.last : s.hi ? Math.round((s.lo + s.hi) / 2) : null; W.left = s.sec || 0; if (s.set === 1) say(e.n + '. ' + e.c[0]); }
  }
  const nextEx = () => W.seq.slice(W.i + 1).find(x => x.k === 'ex');
  function stepNext() { W.i++; if (W.i >= W.seq.length) { W.done = true; W.run = false; beep(1040, .3); say('Тренировка окончена. Отличная работа!'); } else { beep(W.seq[W.i].k === 'rest' ? 520 : 880, .15); prepStep(); } render(); }
  function logSet(v) { const s = cur(); (W.log[s.id] = W.log[s.id] || []).push(v); W.last = v; W.lastId = s.id; stepNext(); }
  setInterval(() => {
    if (!W || !W.run || W.done) return;
    W.left = (W.end - Date.now()) / 1000; const sec = Math.ceil(W.left);
    if (sec !== W.lastSec) { W.lastSec = sec; if (sec <= 3 && sec > 0) beep(660, .06); if (route() === 'player') { const el = $('#cd'); if (el) el.textContent = mmss(W.left); const rg = $('#ringp'); if (rg) { const s = cur(); rg.setAttribute('stroke-dashoffset', (276.5 * (1 - W.left / (s.sec || 1))).toFixed(1)); } } }
    if (W.left <= 0) { const s = cur(); W.run = false; if (s.k === 'ex') logSet(s.sec); else stepNext(); }
  }, 200);
  function vPlayer() {
    if (!W) return `<div class="empty">Тренировка не запущена</div><button class="btn" data-act="go" data-v="today">На главную</button>`;
    if (W.done) return vSummary();
    const s = cur(), total = W.seq.filter(x => x.k === 'ex').length, doneN = W.seq.slice(0, W.i).filter(x => x.k === 'ex').length;
    let h = `<div class="row" style="margin:2px 0 8px"><button class="chip" data-act="quit">✕ Выйти</button><div class="lbl">${esc(W.name)} · ${doneN} из ${total} подходов</div></div><div class="bar" style="margin-bottom:12px"><i style="width:${doneN / total * 100}%"></i></div>`;
    const ringT = col => `<svg width="104" height="104" viewBox="0 0 104 104" style="flex:none" aria-hidden="true"><circle cx="52" cy="52" r="44" fill="none" stroke="var(--soft)" stroke-width="9"/><circle id="ringp" cx="52" cy="52" r="44" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-dasharray="276.5" stroke-dashoffset="${(276.5 * (1 - W.left / (s.sec || 1))).toFixed(1)}" transform="rotate(-90 52 52)"/></svg>`;
    if (s.k === 'rest') {
      const nx = nextEx(), e = nx && D.EX[nx.id];
      h += `<div class="card" style="text-align:center;background:color-mix(in srgb,var(--rest) 9%,var(--card))"><div class="lbl">Отдых</div><div class="big num" id="cd" style="font-size:56px;margin:6px 0;color:var(--rest)">${mmss(W.left)}</div><div class="row" style="justify-content:center;gap:8px"><button class="chip" data-act="addrest">+15 с</button><button class="chip on" data-act="skip">Пропустить</button></div></div>`;
      if (e) h += `<div class="card"><div class="lbl">Дальше · подход ${nx.set} из ${nx.sets}</div><h3>${esc(e.n)}</h3><div class="thumb">${exFig(nx.id)}</div><p class="small" style="margin:8px 0 0">Совет: ${esc(e.c[0])}</p></div>`;
      return h;
    }
    const e = D.EX[s.id];
    const label = s.k === 'warm' ? `Разминка ${s.n} из ${s.of}` : s.k === 'cool' ? `Растяжка ${s.n} из ${s.of}` : `Упражнение ${s.ex} из ${s.of} · подход ${s.set} из ${s.sets}`;
    h += `<div class="card" style="padding:10px"><div class="row"><div class="lbl">${label}</div><button class="chip" data-act="go" data-v="ex-${s.id}" style="min-height:32px;font-size:13px">Техника</button></div><h2 style="margin:4px 0 6px">${esc(e.n)}</h2><div class="thumb">${exFig(s.id)}</div><div class="row" style="justify-content:center;gap:14px;font-size:12px;color:var(--mute);margin-top:6px"><span><i style="display:inline-block;width:9px;height:9px;border-radius:9px;background:${P}"></i> основная</span><span><i style="display:inline-block;width:9px;height:9px;border-radius:9px;background:${SC}"></i> помогает</span></div></div>`;
    if (s.k !== 'ex' || s.sec) {
      const col = s.k === 'ex' ? 'var(--acc)' : 'var(--ok)';
      h += `<div class="row" style="gap:14px;margin-bottom:12px">${ringT(col)}<div><div class="big num" id="cd" style="font-size:40px">${mmss(W.left > 0 ? W.left : s.sec)}</div><div class="small">${esc(e.c[0])}</div></div></div>`;
      if (s.k === 'ex' && !W.run && W.left >= s.sec) h += `<button class="btn" data-act="tgo">Старт · ${s.sec} с</button>`;
      else h += `<div class="row" style="gap:8px"><button class="btn sec" data-act="tpause">${W.run ? 'Пауза' : 'Продолжить'}</button><button class="btn sec" data-act="skip">Дальше</button></div>`;
      return h;
    }
    if (W.stage === 'show') h += `<div class="card" style="text-align:center"><div class="lbl">Цель</div><div class="big num" style="font-size:40px">${s.lo}–${s.hi}</div><div class="lbl">повторов · последние 2–3 должны даваться тяжело</div><div class="gap" style="justify-content:center;margin-top:10px">${e.c.map(c => `<span class="tag">✓ ${esc(c)}</span>`).join('')}</div></div><button class="btn" data-act="setdone">Сделал подход</button>`;
    else h += `<div class="card" style="text-align:center"><div class="lbl">Сколько повторов получилось?</div><div class="stepper" style="margin:10px 0"><button data-act="rep" data-v="-1" aria-label="Меньше">−</button><span class="v num">${W.reps}</span><button data-act="rep" data-v="1" aria-label="Больше">+</button></div>${W.reps >= s.hi ? '<div class="lbl" style="color:var(--ok)">Верхняя граница! Скоро предложу следующую ступень</div>' : ''}</div><button class="btn" data-act="logreps">Сохранить</button>`;
    return h;
  }
  function vSummary() {
    const mins = Math.max(1, Math.round((Date.now() - W.t0) / 60000)), ids = Object.keys(W.log);
    const sets = ids.reduce((a, id) => a + W.log[id].length, 0), reps = ids.filter(id => D.EX[id].type === 'reps').reduce((a, id) => a + W.log[id].reduce((x, y) => x + y, 0), 0);
    const prs = ids.filter(id => { const best = bestOf(id); return D.EX[id].type === 'reps' && Math.max(...W.log[id]) > best && best > 0; });
    let h = `<div style="text-align:center;padding-top:20px"><div class="big" style="font-size:32px">Готово!</div><p class="mute">${mins} мин · ${sets} подходов · ${reps} повторов</p></div>`;
    if (prs.length) h += `<div class="card okbox"><b>Личные рекорды</b><div class="small">${prs.map(id => esc(D.EX[id].n) + ': ' + Math.max(...W.log[id])).join(' · ')}</div></div>`;
    h += `<div class="card"><h3>Как прошло?</h3><p class="lbl">От ответа зависит следующая тренировка</p><div class="row" style="gap:8px">${[['hard', 'Тяжело'], ['ok', 'Нормально'], ['easy', 'Легко']].map(([k, t]) => `<button class="chip ${W.feel === k ? 'on' : ''}" data-act="feel" data-v="${k}" style="flex:1;justify-content:center">${t}</button>`).join('')}</div>${W.msg ? `<p class="small" style="margin:10px 0 0">${W.msg}</p>` : ''}</div>`;
    h += `<button class="btn" data-act="finish" ${W.feel ? '' : 'disabled'}>Сохранить тренировку</button><p class="fab-note">Мышцы появятся на карте восстановления</p>`;
    return h;
  }
  function bestOf(id) { let b = 0; S.hist.forEach(h => (h.ex || []).forEach(x => { if (x.id === id) b = Math.max(b, ...x.sets); })); return b; }
  function feelMsg(f) {
    const ups = [];
    Object.keys(W.log).forEach(id => {
      const e = D.EX[id], s = W.seq.find(x => x.k === 'ex' && x.id === id); if (!s || !s.slot || !D.LAD[s.slot]) return;
      if (e.type === 'reps') { const mn = Math.min(...W.log[id]); if ((mn >= s.hi && f !== 'hard') || (f === 'easy' && mn >= s.lo)) { const lad = ladder(s.slot), pos = lad.indexOf(id); if (pos >= 0 && pos < lad.length - 1) ups.push([s.slot, lad[pos + 1]]); } }
      else if (f === 'easy') ups.push([null, id]);
    });
    return ups;
  }
  function finishWorkout() {
    const ups = feelMsg(W.feel); ups.forEach(([sl, id]) => { if (sl) S.lv[sl] = (S.lv[sl] || 0) + 1; else S.tsec[id] = Math.min(90, (S.tsec[id] || D.EX[id].type === 'time' && 30) + 5); });
    const load = {}, ex = [];
    Object.keys(W.log).forEach(id => { const e = D.EX[id], n = W.log[id].length; (e.p || []).forEach(m => { load[m] = (load[m] || 0) + n * 1.2; }); (e.s || []).forEach(m => { load[m] = (load[m] || 0) + n * .5; }); ex.push({ id, sets: W.log[id] }); });
    S.hist.push({ t: Date.now(), name: W.name, dur: Math.max(1, Math.round((Date.now() - W.t0) / 60000)), sets: ex.reduce((a, x) => a + x.sets.length, 0), ex, load, feel: W.feel });
    S.hist = S.hist.slice(-300); save(); W = null; go('today');
  }

  /* ---------- упражнение ---------- */
  function vEx(id) {
    const e = D.EX[id]; if (!e) return back('body') + '<div class="empty">Упражнение не найдено</div>';
    const slot = e.slot, lad = D.LAD[slot] ? ladder(slot) : [], pos = lad.indexOf(id), nd = needs(id), best = bestOf(id);
    let h = `<button class="back" data-act="hback">← Назад</button><h1>${esc(e.n)}</h1><div style="margin:6px 0 10px">${e.p.map(m => `<span class="tag p">${D.MU[m].n}</span>`).join('')}${(e.s || []).map(m => `<span class="tag s">${D.MU[m].n}</span>`).join('')}</div>`;
    h += `<div class="card" style="padding:10px"><div class="thumb">${exFig(id)}</div></div>`;
    if (nd) h += `<div class="card warnbox small">${esc(nd)}</div>`;
    h += `<div class="card" style="border-color:var(--acc)"><h3>Почему это работает</h3><p style="margin:0">${esc(e.why)}</p></div>`;
    h += `<div class="card"><h3>Как выполнять</h3><ol style="margin:0;padding-left:20px">${e.st.map(x => `<li style="margin-bottom:6px">${esc(x)}</li>`).join('')}</ol></div>`;
    h += `<div class="grid2"><div class="card okbox"><h3 style="font-size:14px">Держи в голове</h3>${e.c.map(c => `<div class="small">✓ ${esc(c)}</div>`).join('')}</div><div class="card warnbox"><h3 style="font-size:14px">Частые ошибки</h3>${(e.mk.length ? e.mk : ['—']).map(c => `<div class="small">✕ ${esc(c)}</div>`).join('')}</div></div>`;
    if (lad.length > 1 && pos >= 0) h += `<div class="card"><h3>Лестница сложности</h3><div class="list">${lad.map((x, i) => `<button class="row" data-act="go" data-v="ex-${x}" style="width:100%;text-align:left"><span><b style="color:${x === id ? 'var(--acc)' : 'inherit'}">${i + 1}. ${esc(D.EX[x].n)}</b>${x === pick(slot) ? ' <span class="tag p">твоя ступень</span>' : ''}</span><span class="mute">›</span></button>`).join('')}</div></div>`;
    if (best) h += `<div class="card row"><span>Твой рекорд</span><b class="num">${best} ${e.type === 'time' ? 'с' : 'повт.'}</b></div>`;
    (e.p || []).slice(0, 1).forEach(m => { const mu = D.MU[m]; h += `<div class="card"><div class="lbl">Мышца</div><h3>${mu.n}</h3><p class="small" style="margin:0">${esc(mu.a)}</p></div>`; });
    return h;
  }

  /* ---------- тело ---------- */
  const SLOTS = [['legs', 'Ноги'], ['hinge', 'Ягодицы'], ['push', 'Грудь и плечи'], ['pull', 'Спина'], ['core', 'Пресс'], ['arms', 'Руки'], ['cardio', 'Кардио'], ['stretch', 'Растяжка']];
  function vBody() {
    let h = `<h1 style="margin-top:4px">Тело</h1><div class="seg">${[['map', 'Карта'], ['lib', 'Упражнения'], ['learn', 'Учёба']].map(([k, t]) => `<button class="${ui.bseg === k ? 'on' : ''}" data-act="bseg" data-v="${k}">${t}</button>`).join('')}</div>`;
    if (ui.bseg === 'map') {
      const fa = fatigue(), m = D.MU[ui.mus], f = fa[ui.mus] || 0;
      const exs = D.E.filter(e => e.p.includes(ui.mus) && e.slot !== 'stretch' && e.slot !== 'warm').sort((a, b) => avail(b.id) - avail(a.id));
      const lastH = [...S.hist].reverse().find(x => x.load && x.load[ui.mus]);
      h += `<p class="lbl" style="margin-top:0">Красным — что ещё восстанавливается после тренировок за 3 дня. Нажми на мышцу.</p><div class="card" style="padding:8px">${bodyMap(id => id === ui.mus ? 'var(--ink)' : heat(fa[id] || 0))}<div class="row lbl" style="justify-content:space-around"><span>Спереди</span><span>Сзади</span></div></div>`;
      h += `<div class="card"><div class="row"><div><div class="lbl">${m.g}</div><h2 style="margin:0">${m.n}</h2></div><span class="tag ${f > .4 ? 'p' : ''}">${f > .05 ? 'восстановлена на ' + Math.round((1 - f) * 100) + '%' : 'свежая'}</span></div><p style="margin:8px 0">${esc(m.f)}</p><div class="lbl">Углы и акценты</div><p class="small" style="margin:2px 0 8px">${esc(m.a)}</p><div class="lbl">Частые ошибки</div><p class="small" style="margin:2px 0 8px">${esc(m.m)}</p>${lastH ? `<div class="lbl">Последняя нагрузка: ${esc(lastH.name)}, ${fd(new Date(lastH.t))}</div>` : ''}<div class="gap" style="margin-top:10px">${exs.map(e => `<button class="chip" data-act="go" data-v="ex-${e.id}" style="${avail(e.id) ? '' : 'opacity:.5'}">${esc(e.n)}</button>`).join('')}</div></div>`;
    } else if (ui.bseg === 'lib') {
      h += `<div class="gap" style="margin-bottom:12px;overflow-x:auto;flex-wrap:nowrap;padding-bottom:4px">${SLOTS.map(([k, t]) => `<button class="chip ${ui.exf === k ? 'on' : ''}" data-act="exf" data-v="${k}" style="flex:none">${t}</button>`).join('')}</div>`;
      const list = D.E.filter(e => e.slot === ui.exf || (ui.exf === 'legs' && e.slot === 'calves'));
      const order = D.LAD[ui.exf] || [];
      list.sort((a, b) => (order.indexOf(a.id) + 99) % 99 - (order.indexOf(b.id) + 99) % 99);
      h += `<div class="card"><div class="list">${list.map(e => { const ok = avail(e.id), mine = D.LAD[e.slot] && pick(e.slot) === e.id; return `<button class="row" data-act="go" data-v="ex-${e.id}" style="width:100%;text-align:left;${ok ? '' : 'opacity:.55'}"><div class="thumb" style="width:72px;flex:none">${exFig(e.id, 'b')}</div><div style="flex:1"><b>${esc(e.n)}</b>${mine ? ' <span class="tag p">твоя ступень</span>' : ''}<div class="lbl">${e.p.map(m => D.MU[m].n).join(', ')}${ok ? '' : ' · ' + esc(needs(e.id))}</div></div><span class="mute">›</span></button>`; }).join('')}</div></div>`;
    } else {
      h += `<div class="card"><h3>Уроки</h3><div class="list">${D.LESSONS.map((l, i) => `<button class="row" data-act="go" data-v="lesson-${l.id}" style="width:100%;text-align:left"><span><b>${i + 1}. ${esc(l.n)}</b><div class="lbl">${l.min} мин</div></span><span class="${S.lessons.includes(l.id) ? 'tag p' : 'mute'}">${S.lessons.includes(l.id) ? 'прочитан' : '›'}</span></button>`).join('')}</div></div><h2>Базовые принципы</h2>${D.BASICS.map(([t, d]) => `<div class="card"><h3>${t}</h3><p class="small" style="margin:0">${d}</p></div>`).join('')}<p class="lbl">Справочная информация, не медицинская рекомендация.</p>`;
    }
    return h;
  }
  function vLesson(id) {
    const l = D.LESSONS.find(x => x.id === id); if (!l) return back('body') + '<div class="empty">Урок не найден</div>';
    const i = D.LESSONS.indexOf(l), nx = D.LESSONS[i + 1];
    return `${back('body', 'Тело')}<div class="lbl">Урок ${i + 1} из ${D.LESSONS.length} · ${l.min} мин</div><h1>${esc(l.n)}</h1>${l.b.map(p => `<p style="font-size:16px;line-height:1.6">${esc(p)}</p>`).join('')}<button class="btn ${S.lessons.includes(id) ? 'sec' : ''}" data-act="lessondone" data-v="${id}">${S.lessons.includes(id) ? 'Прочитано ✓' : 'Прочитал'}</button>${nx ? `<button class="btn sec" data-act="go" data-v="lesson-${nx.id}" style="margin-top:10px">Следующий: ${esc(nx.n)}</button>` : ''}`;
  }

  /* ---------- питание ---------- */
  const MEALS = ['Завтрак', 'Обед', 'Ужин', 'Перекус'];
  const allFoods = () => D.F.concat(S.custom);
  function vFood() {
    const d = ui.fd, t = targets(), sf = sumFood(d), wat = S.water[d] || 0, list = dayFood(d), isT = d === dk();
    const left = { k: t.k - sf.k, p: t.p - sf.p };
    let h = `<div class="row" style="margin-top:4px"><h1 style="margin:0">Питание</h1><button class="chip" data-act="go" data-v="shop">Покупки${S.shop.filter(x => !x.done).length ? ' · ' + S.shop.filter(x => !x.done).length : ''}</button></div><div class="row" style="margin:10px 0"><button class="chip" data-act="fday" data-v="-1" aria-label="Предыдущий день">←</button><b>${isT ? 'Сегодня' : fd(pd(d))}</b><button class="chip" data-act="fday" data-v="1" aria-label="Следующий день">→</button></div>`;
    h += `<div class="card"><div class="row">${ring(sf.k, t.k, 'var(--ink)', 'ккал')}${ring(sf.p, t.p, 'var(--acc)', 'белки', ' г')}${ring(sf.f, t.f, 'var(--warn)', 'жиры', ' г')}${ring(sf.c, t.c, 'var(--rest)', 'углев.', ' г')}</div><p class="small" style="margin:10px 0 0">${left.k > 50 ? `Осталось <b class="num">${rnd(left.k)} ккал</b> и <b class="num">${Math.max(0, rnd(left.p))} г белка</b>.` : left.k > -150 ? 'Норма на сегодня выполнена.' : `Сегодня на ${rnd(-left.k)} ккал больше нормы — это нормально, главное — неделя в целом.`}</p></div>`;
    h += `<div class="card"><div class="row"><div><b>Вода</b><div class="lbl num">${wat} из ${t.water} мл</div></div><div class="gap"><button class="chip" data-act="water" data-v="-250">−</button><button class="chip on" data-act="water" data-v="250">+ 250 мл</button></div></div><div class="bar" style="margin-top:8px"><i style="width:${Math.min(100, wat / t.water * 100)}%;background:var(--rest)"></i></div></div>`;
    h += `<div class="card"><h3>Добавить еду</h3><div class="seg">${MEALS.map(m => `<button class="${ui.meal === m ? 'on' : ''}" data-act="meal" data-v="${m}">${m}</button>`).join('')}</div><input id="fq" placeholder="Поиск: гречка, творог, курица…" value="${esc(ui.q)}" autocomplete="off" aria-label="Поиск продукта"><div id="fres">${foodRes()}</div></div>`;
    const grp = MEALS.map(m => [m, list.map((x, i) => [x, i]).filter(([x]) => x.m === m)]).filter(([, a]) => a.length);
    h += `<div class="card"><h3>Дневник</h3>${grp.length ? grp.map(([m, a]) => `<div class="lbl" style="margin-top:8px;font-weight:700">${m} · ${rnd(a.reduce((s, [x]) => s + x.k, 0))} ккал</div><div class="list">${a.map(([x, i]) => `<div class="row"><span style="flex:1">${esc(x.n)}<div class="lbl num">${x.g ? x.g + ' г · ' : ''}${rnd(x.k)} ккал · Б ${R1(x.p)} · Ж ${R1(x.f)} · У ${R1(x.c)}</div></span><button class="chip" data-act="fdel" data-v="${i}" aria-label="Удалить" style="min-height:34px">✕</button></div>`).join('')}</div>`).join('') : '<div class="empty">Пока пусто. Найди продукт выше или выбери рецепт.</div>'}</div>`;
    const tags = [['all', 'Все'], ['protein', 'Белок'], ['quick', 'Быстро'], [S.prof.goal === 'bulk' ? 'bulk' : 'cut', S.prof.goal === 'bulk' ? 'На массу' : 'На сушку'], ['veg', 'Без мяса'], ['halal', 'Халяль']];
    const rs = D.R.filter(r => ui.rf === 'all' || r.tags.includes(ui.rf)).map(r => ({ r, m: rMac(r) })).sort((a, b) => b.m.p / b.m.k - a.m.p / a.m.k);
    h += `<h2>Рецепты</h2><div class="gap" style="margin-bottom:10px;overflow-x:auto;flex-wrap:nowrap;padding-bottom:4px">${tags.map(([k, t]) => `<button class="chip ${ui.rf === k ? 'on' : ''}" data-act="rf" data-v="${k}" style="flex:none">${t}</button>`).join('')}</div>${rs.map(({ r, m }) => `<button class="card row" data-act="go" data-v="recipe-${r.id}" style="width:100%;text-align:left;gap:12px"><div style="width:54px;height:54px;flex:none;border-radius:14px;background:color-mix(in srgb,var(--acc) 14%,var(--card));display:grid;place-items:center;font:700 13px Unbounded">${rnd(m.p)}г</div><div style="flex:1"><b>${esc(r.n)}</b><div class="lbl num">${rnd(m.k)} ккал · Б ${rnd(m.p)} · Ж ${rnd(m.f)} · У ${rnd(m.c)} · ${r.t} мин</div></div></button>`).join('')}`;
    h += `<details class="card"><summary style="cursor:pointer;font-weight:700;min-height:28px">Свой продукт (на 100 г)</summary><div class="grid2" style="margin-top:10px"><input id="cN" placeholder="Название" style="grid-column:1/-1"><input id="cK" type="number" inputmode="decimal" placeholder="Ккал"><input id="cP" type="number" inputmode="decimal" placeholder="Белки"><input id="cF" type="number" inputmode="decimal" placeholder="Жиры"><input id="cC" type="number" inputmode="decimal" placeholder="Углеводы"></div><button class="btn sec" data-act="cfood" style="margin-top:10px">Сохранить продукт</button></details>`;
    h += `<div class="grid2"><div class="card"><b>Сканер штрихкодов</b><div class="lbl">Появится в версии из App Store</div></div><div class="card"><b>Калории по фото</b><div class="lbl">Появится в версии из App Store</div></div></div><p class="lbl">Значения продуктов — средние табличные. Норма: ${t.k} ккал, Б ${t.p} г, Ж ${t.f} г, У ${t.c} г (расход ~${t.tdee} ккал${S.tdee ? ', уточнён по твоим данным' : ''}).</p>`;
    return h;
  }
  function foodRes() {
    const q = ui.q.trim().toLowerCase(), F = allFoods();
    if (ui.sel != null) { const f = F[ui.sel]; if (!f) { ui.sel = null; return ''; } return `<div class="card okbox" style="margin:10px 0 0"><b>${esc(f[0])}</b><div class="lbl">на 100 г: ${f[1]} ккал · Б ${f[2]} · Ж ${f[3]} · У ${f[4]}</div><div class="row" style="margin-top:8px;gap:8px"><input id="fg" type="number" inputmode="numeric" value="100" aria-label="Граммы" style="max-width:110px"><span class="lbl">г</span><button class="btn" data-act="fadd" style="flex:1;min-height:44px">Добавить в «${ui.meal}»</button></div><button class="lbl" data-act="fcancel" style="margin-top:8px">Отмена</button></div>`; }
    if (!q) return '';
    const res = F.map((f, i) => [f, i]).filter(([f]) => f[0].toLowerCase().includes(q)).sort((a, b) => (b[0][0].toLowerCase().startsWith(q) ? 1 : 0) - (a[0][0].toLowerCase().startsWith(q) ? 1 : 0)).slice(0, 8);
    return res.length ? `<div class="list" style="margin-top:6px">${res.map(([f, i]) => `<button class="row" data-act="fsel" data-v="${i}" style="width:100%;text-align:left"><span>${esc(f[0])}</span><span class="lbl num">${f[1]} ккал</span></button>`).join('')}</div>` : '<div class="lbl" style="margin-top:8px">Не нашёл. Добавь как свой продукт ниже.</div>';
  }
  const rMac = (r, m = 1) => r.ing.reduce((s, [i, g]) => { const f = D.F[i], q = g * m / 100; return { k: s.k + f[1] * q, p: s.p + f[2] * q, f: s.f + f[3] * q, c: s.c + f[4] * q }; }, { k: 0, p: 0, f: 0, c: 0 });
  function vRecipe(id) {
    const r = D.R.find(x => x.id === id); if (!r) return back('food') + '<div class="empty">Рецепт не найден</div>';
    const base = rMac(r); if (!ui.kc || ui.kcFor !== id) { ui.kc = Math.round(base.k / 50) * 50; ui.kcFor = id; }
    const m = ui.kc / base.k, M = rMac(r, m);
    return `${back('food', 'Питание')}<h1>${esc(r.n)}</h1><div style="margin:4px 0 10px">${r.tags.map(t => `<span class="tag">${{ protein: 'много белка', quick: 'быстро', cut: 'сушка', bulk: 'масса', veg: 'без мяса', halal: 'халяль' }[t]}</span>`).join('')}<span class="tag">${r.t} мин</span></div><div class="card"><div class="row"><span class="lbl">Калорийность порции</span><span class="big num" id="kcv">${ui.kc}</span></div><input type="range" min="200" max="1400" step="50" value="${ui.kc}" data-kc="1" style="accent-color:var(--acc);padding:0;border:0;background:none" aria-label="Калорийность порции"><div class="row num" style="font-size:14px" id="kcm"><span>Б <b>${rnd(M.p)}</b> г</span><span>Ж <b>${rnd(M.f)}</b> г</span><span>У <b>${rnd(M.c)}</b> г</span></div></div><div class="card"><h3>Ингредиенты</h3><div class="list" id="kci">${r.ing.map(([i, g]) => `<div class="row"><span>${esc(D.F[i][0])}</span><b class="num">${rnd(g * m)} г</b></div>`).join('')}</div></div><div class="card"><h3>Как готовить</h3><ol style="margin:0;padding-left:20px">${r.st.map(s => `<li style="margin-bottom:6px">${esc(s)}</li>`).join('')}</ol></div><div class="seg">${MEALS.map(x => `<button class="${ui.meal === x ? 'on' : ''}" data-act="meal" data-v="${x}">${x}</button>`).join('')}</div><button class="btn" data-act="ate" data-v="${id}">Съел — добавить в «${ui.meal}»</button><button class="btn sec" data-act="toshop" data-v="${id}" style="margin-top:10px">В список покупок</button>`;
  }
  function vShop() {
    const a = S.shop;
    return `${back('food', 'Питание')}<h1>Список покупок</h1>${a.length ? `<div class="card"><div class="list">${a.map((x, i) => `<label class="row" style="cursor:pointer"><span style="${x.done ? 'text-decoration:line-through;color:var(--mute)' : ''}">${esc(x.n)}</span><span class="row" style="gap:10px"><b class="num">${rnd(x.g)} г</b><input type="checkbox" data-shop="${i}" ${x.done ? 'checked' : ''} style="width:24px;min-height:24px"></span></label>`).join('')}</div></div><button class="btn sec" data-act="shopclear">Убрать купленное</button>` : '<div class="empty">Пусто. Открой рецепт и нажми «В список покупок».</div>'}`;
  }

  /* ---------- прогресс ---------- */
  function vProg() {
    const t = trend(), fc = forecast(), p = S.prof, ad = adaptive(), last = t[t.length - 1];
    let h = `<h1 style="margin-top:4px">Прогресс</h1><div class="card"><div class="row"><div><div class="lbl">Вес, тренд</div><span class="big num">${R1(curW())} кг</span></div>${t.length > 1 ? `<span class="tag ${(curW() - t[0].v) * (p.goal === 'bulk' ? 1 : -1) > 0 ? 'p' : ''}">${curW() - t[0].v > 0 ? '+' : ''}${R1(curW() - t[0].v)} кг с ${fd(pd(t[0].d))}</span>` : ''}</div>${chart(t, fc)}<div class="lbl">Точки — взвешивания, линия — тренд без скачков воды${fc.done ? '' : ', пунктир — прогноз этапа'}.</div><div class="row" style="gap:8px;margin-top:10px"><input id="wIn" type="number" inputmode="decimal" step="0.1" placeholder="Вес сегодня, кг" aria-label="Вес сегодня"><button class="btn" data-act="wsave" style="width:auto">Записать</button></div></div>`;
    if (!fc.done) h += `<div class="card"><div class="row"><div><div class="lbl">Этап «${esc(fc.s.n)}»</div><b>до ${R1(fc.s.to)} кг: ${fd(fc.a)} — ${fd(fc.b)}</b></div></div><p class="small" style="margin:6px 0 0">План: ${R1(fc.s.rate)} кг в неделю.${fc.rr != null ? ` По факту: ${fc.rr > 0 ? '+' : ''}${R1(fc.rr)} кг в неделю.` : ' Прогноз уточнится после 10 дней взвешиваний.'}</p></div>`;
    h += `<div class="card"><h3>Путь к цели</h3>${fc.st.map((s, i) => `<div class="row" style="justify-content:flex-start;gap:12px;padding:8px 0"><span style="width:28px;height:28px;flex:none;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:700;background:${i < fc.i ? 'var(--ok)' : i === fc.i ? 'var(--acc)' : 'var(--soft)'};color:${i <= fc.i ? '#fff' : 'var(--mute)'}">${i < fc.i ? '✓' : i + 1}</span><div><b>${esc(s.n)}</b><div class="lbl">${s.rate ? `${R1(s.from)} → ${R1(s.to)} кг · ~${Math.max(1, rnd(s.weeks))} нед` : esc(s.d)}</div></div></div>`).join('')}</div>`;
    if (ad) h += `<div class="card okbox"><b>Твой реальный расход: ~${ad.tdee} ккал</b><p class="small" style="margin:6px 0 10px">По ${ad.logged} дням дневника и изменению веса за ${ad.days} дней. Формула давала ~${targets().tdee} ккал.</p>${S.tdee === ad.tdee ? '<span class="tag p">используется</span>' : `<button class="btn ok" data-act="usetdee" data-v="${ad.tdee}">Использовать для нормы</button>`}</div>`;
    else h += `<div class="card"><b>Личный расход калорий</b><p class="small" style="margin:6px 0 0">Через 2 недели взвешиваний и дневника питания посчитаю твой реальный расход — точнее любой формулы.</p></div>`;
    const wk = weekStats(); h += `<div class="card"><h3>Итог недели</h3>${wk.map(([a, b, f]) => `<div style="margin:8px 0"><div class="row small"><span>${a}</span><b>${b}</b></div><div class="bar"><i style="width:${f * 100}%"></i></div></div>`).join('')}</div>`;
    const bars = Array.from({ length: 8 }, (_, i) => { const end = addDays(new Date(), -7 * (7 - i)), st = addDays(end, -6); return S.hist.filter(x => { const d = dk(new Date(x.t)); return d >= dk(st) && d <= dk(end); }).length; });
    const mx = Math.max(p.days, ...bars);
    h += `<div class="card"><h3>Тренировки по неделям</h3><div style="display:grid;grid-template-columns:repeat(8,1fr);gap:6px;align-items:end;height:90px;margin-top:8px">${bars.map(v => `<div style="display:flex;flex-direction:column;justify-content:flex-end;height:100%"><div class="lbl num" style="text-align:center">${v || ''}</div><i style="display:block;height:${Math.max(3, v / mx * 70)}px;border-radius:5px;background:${v >= p.days ? 'var(--acc)' : 'var(--musc)'}"></i></div>`).join('')}</div><div class="row lbl" style="margin-top:4px"><span>8 нед назад</span><span>эта неделя</span></div></div>`;
    const prs = {}; S.hist.forEach(x => (x.ex || []).forEach(e => { prs[e.id] = Math.max(prs[e.id] || 0, ...e.sets); }));
    h += `<div class="card"><h3>Рекорды</h3>${Object.keys(prs).length ? `<div class="list">${Object.entries(prs).map(([id, v]) => `<div class="row"><span>${esc(D.EX[id].n)}</span><b class="num">${v} ${D.EX[id].type === 'time' ? 'с' : 'повт.'}</b></div>`).join('')}</div>` : '<div class="empty">Появятся после первой тренировки</div>'}</div>`;
    const lm = S.meas[S.meas.length - 1], fm = S.meas[0];
    h += `<div class="card"><h3>Замеры, см</h3><div class="grid3">${[['waist', 'Талия'], ['chest', 'Грудь'], ['hips', 'Бёдра']].map(([k, l]) => `<div><label class="lbl" for="m-${k}">${l}${lm && lm[k] ? ` · ${lm[k]}` : ''}${lm && fm && lm !== fm && lm[k] && fm[k] ? ` (${lm[k] - fm[k] > 0 ? '+' : ''}${R1(lm[k] - fm[k])})` : ''}</label><input id="m-${k}" type="number" inputmode="decimal" step="0.5"></div>`).join('')}</div><button class="btn sec" data-act="msave" style="margin-top:10px">Сохранить замеры</button></div>`;
    return h;
  }
  function weekStats() {
    const t = targets(), now = new Date(), mon = addDays(now, -((now.getDay() + 6) % 7)), days = []; for (let d = mon; dk(d) <= dk(now); d = addDays(d, 1)) days.push(dk(d));
    const wk = S.hist.filter(x => dk(new Date(x.t)) >= days[0]).length, prot = days.filter(d => sumFood(d).p >= t.p * .9).length, wat = days.filter(d => (S.water[d] || 0) >= t.water * .9).length;
    return [['Тренировки', `${wk} из ${S.prof.days}`, Math.min(1, wk / S.prof.days)], ['Белок в норме', `${prot} из ${days.length} дн.`, prot / days.length], ['Вода в норме', `${wat} из ${days.length} дн.`, wat / days.length]];
  }
  function chart(t, fc) {
    if (t.length < 1) return '';
    const W0 = 340, H0 = 170, d0 = pd(t[0].d), endD = fc.done ? pd(t[t.length - 1].d) : fc.b, span = Math.max(14, (endD - d0) / 864e5);
    const vals = t.map(o => o.w).concat(fc.done ? [] : [fc.s.to]); let lo = Math.min(...vals) - 1, hi = Math.max(...vals) + 1;
    const X = d => 30 + (pd(d) - d0) / 864e5 / span * (W0 - 40), Y = v => 14 + (hi - v) / (hi - lo) * (H0 - 36), XD = dt => 30 + (dt - d0) / 864e5 / span * (W0 - 40);
    let s = `<svg viewBox="0 0 ${W0} ${H0}" width="100%" role="img" aria-label="График веса">`;
    [hi - 1, (hi + lo) / 2, lo + 1].forEach(v => { s += `<line x1="30" x2="${W0}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="var(--line)"/><text x="0" y="${(Y(v) + 4).toFixed(1)}" font-size="10" fill="var(--mute)">${R1(v)}</text>`; });
    if (!fc.done) { const lx = X(t[t.length - 1].d), ly = Y(t[t.length - 1].v); s += `<rect x="${XD(fc.a).toFixed(1)}" y="${(Y(fc.s.to) - 6).toFixed(1)}" width="${Math.max(4, XD(fc.b) - XD(fc.a)).toFixed(1)}" height="12" rx="6" fill="color-mix(in srgb,var(--ok) 25%,transparent)"/><line x1="${lx.toFixed(1)}" y1="${ly.toFixed(1)}" x2="${((XD(fc.a) + XD(fc.b)) / 2).toFixed(1)}" y2="${Y(fc.s.to).toFixed(1)}" stroke="var(--ok)" stroke-width="2" stroke-dasharray="5 5"/>`; }
    s += t.map(o => `<circle cx="${X(o.d).toFixed(1)}" cy="${Y(o.w).toFixed(1)}" r="3" fill="var(--musc)"/>`).join('');
    if (t.length > 1) s += `<polyline points="${t.map(o => X(o.d).toFixed(1) + ',' + Y(o.v).toFixed(1)).join(' ')}" fill="none" stroke="var(--acc)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    else s += `<circle cx="${X(t[0].d).toFixed(1)}" cy="${Y(t[0].v).toFixed(1)}" r="5" fill="var(--acc)"/>`;
    s += `<text x="30" y="${H0 - 4}" font-size="10" fill="var(--mute)">${fd(d0)}</text><text x="${W0}" y="${H0 - 4}" font-size="10" fill="var(--mute)" text-anchor="end">${fd(endD)}</text></svg>`;
    return s;
  }

  /* ---------- таймер ---------- */
  const PRE = [['Табата', 10, 20, 10, 8], ['HIIT 40/20', 10, 40, 20, 10], ['EMOM 10', 10, 60, 0, 10], ['Отдых 90 с', 0, 90, 0, 1]];
  let T = { cfg: PRE[0].slice(1), seq: [], i: 0, left: 0, run: false, end: 0, done: false, pre: 0 };
  function tBuild() { const [pr, w, r, n] = T.cfg, s = []; if (pr) s.push(['Приготовься', pr, 'p']); for (let i = 1; i <= n; i++) { s.push([`Работа · ${i}/${n}`, w, 'w']); if (r && i < n) s.push(['Отдых', r, 'r']); } T.seq = s; T.i = 0; T.left = s[0][1]; T.run = false; T.done = false; }
  tBuild();
  setInterval(() => { if (!T.run) return; T.left = (T.end - Date.now()) / 1000; const sec = Math.ceil(T.left); if (sec !== T.ls) { T.ls = sec; if (sec <= 3 && sec > 0) beep(660, .06); if (route() === 'timer') tPaint(); } if (T.left <= 0) { T.i++; if (T.i >= T.seq.length) { T.run = false; T.done = true; beep(1040, .4); say('Готово'); render(); return; } T.left = T.seq[T.i][1]; T.end = Date.now() + T.left * 1000; beep(T.seq[T.i][2] === 'w' ? 1040 : 520, .25); say(T.seq[T.i][2] === 'w' ? 'Работа' : 'Отдых'); if (route() === 'timer') render(); } }, 150);
  function tPaint() { const el = $('#tcd'); if (el) el.textContent = mmss(T.left); const rg = $('#tring'), s = T.seq[T.i]; if (rg && s) rg.setAttribute('stroke-dashoffset', (879.6 * (1 - T.left / s[1])).toFixed(1)); }
  function vTimer() {
    const s = T.seq[T.i] || ['', 1, 'w'], col = T.done ? 'var(--ok)' : s[2] === 'w' ? 'var(--acc)' : s[2] === 'r' ? 'var(--rest)' : 'var(--warn)';
    return `${back('train', 'Тренировки')}<h1>Интервальный таймер</h1><div style="position:relative;max-width:320px;margin:0 auto;aspect-ratio:1"><svg viewBox="0 0 320 320" style="position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)" aria-hidden="true"><circle cx="160" cy="160" r="140" fill="none" stroke="var(--soft)" stroke-width="16"/><circle id="tring" cx="160" cy="160" r="140" fill="none" stroke="${col}" stroke-width="16" stroke-linecap="round" stroke-dasharray="879.6" stroke-dashoffset="${T.done ? 0 : (879.6 * (1 - T.left / s[1])).toFixed(1)}"/></svg><div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><div class="big num" id="tcd" style="font-size:64px;color:${col}">${T.done ? '00:00' : mmss(T.left)}</div><b style="font-size:18px">${T.done ? 'Готово!' : esc(s[0])}</b></div></div><div class="row" style="gap:8px;margin:14px 0"><button class="btn" data-act="tt">${T.run ? 'Пауза' : T.done ? 'Ещё раз' : 'Старт'}</button><button class="btn sec" data-act="treset" style="width:auto">Сброс</button></div><div class="card"><div class="gap" style="margin-bottom:10px">${PRE.map((p, i) => `<button class="chip ${T.pre === i ? 'on' : ''}" data-act="tpre" data-v="${i}">${p[0]}</button>`).join('')}</div><div class="grid2">${[['Подготовка, с', 0], ['Работа, с', 1], ['Отдых, с', 2], ['Раунды', 3]].map(([l, k]) => `<div><label class="lbl" for="tc${k}">${l}</label><input id="tc${k}" type="number" inputmode="numeric" min="0" value="${T.cfg[k]}" data-tc="${k}"></div>`).join('')}</div></div>`;
  }

  /* ---------- дыхание ---------- */
  let B = null;
  function vBreath() {
    if (B) return vBreathRun();
    const ok = ui.bsafe;
    return `${back('train', 'Тренировки')}<h1>Дыхание</h1>${D.BREATH.map(b => `<div class="card"><div class="row"><div><b>${esc(b.n)}</b><div class="lbl">${esc(b.d)}</div></div><button class="chip on" data-act="bstart" data-v="${b.id}" ${b.risky && !ok ? 'disabled style="opacity:.45"' : ''}>Начать</button></div>${b.risky ? `<div class="card warnbox" style="margin:10px 0 0"><p class="small" style="margin:0 0 8px">Только сидя или лёжа. Никогда в воде, в ванной, за рулём: можно потерять сознание. Нельзя при беременности и эпилепсии; при болезнях сердца — сначала к врачу.</p><label class="row" style="justify-content:flex-start;gap:10px"><input type="checkbox" data-bsafe="1" ${ok ? 'checked' : ''} style="width:22px;min-height:22px"><span class="small">Я сижу или лежу, рядом нет воды, я не за рулём</span></label></div>` : ''}</div>`).join('')}<div class="card"><h3>Задержки дыхания</h3>${S.breath.length ? `<div class="list">${S.breath.slice(-6).reverse().map(x => `<div class="row"><span>${fd(new Date(x.t))}</span><span class="num">${x.h.map(mmss).join(' · ')}</span></div>`).join('')}</div>` : '<div class="empty">Появятся после практики Вима Хофа</div>'}</div>`;
  }
  function bStart(id) { const b = D.BREATH.find(x => x.id === id); B = { b, t0: performance.now(), round: 1, ph: 'breathe', holds: [], step: 0, cyc: 1, done: false }; beep(440, .1); say(b.id === 'wimhof' ? 'Начинаем. Глубокий вдох, свободный выдох' : b.n); go('breath'); }
  function bPhase(ph) { B.ph = ph; B.t0 = performance.now(); if (ph === 'hold') { beep(330, .3); say('Выдохни и задержи дыхание'); } if (ph === 'recover') { beep(660, .3); say('Глубокий вдох и задержи'); } if (ph === 'breathe') say('Раунд ' + B.round); render(); }
  function vBreathRun() {
    const b = B.b; if (B.done) return `<div style="text-align:center;padding-top:40px"><div class="big">Готово</div><p class="mute">${B.holds.length ? 'Задержки: ' + B.holds.map(mmss).join(' · ') : 'Посиди спокойно минуту.'}</p></div><button class="btn" data-act="bend">Закрыть</button>`;
    return `<div class="row" style="margin:2px 0 8px"><button class="chip" data-act="bend">✕ Закончить</button><div class="lbl">${esc(b.n)}</div></div><div style="position:relative;aspect-ratio:1;max-width:340px;margin:10px auto;display:grid;place-items:center"><div id="bub" style="position:absolute;inset:6%;border-radius:50%;border:3px solid var(--rest);background:color-mix(in srgb,var(--rest) 16%,transparent);transform:scale(.55)"></div><div style="position:relative;text-align:center"><div class="lbl" id="bRd"></div><div class="big num" id="bBig" style="font-size:56px"></div><b id="bPh" style="font-size:18px"></b><div class="lbl" id="bSub" style="max-width:220px"></div></div></div>${b.id === 'wimhof' ? `<button class="btn" data-act="bair" id="bAir" style="display:${B.ph === 'hold' ? 'flex' : 'none'}">Вдохнуть</button>` : ''}`;
  }
  const ease = x => .5 - Math.cos(Math.PI * x) / 2;
  setInterval(() => {
    if (!B || B.done || route() !== 'breath') return;
    const el = (performance.now() - B.t0) / 1000, bub = $('#bub'); if (!bub) return;
    let sc = .55, col = 'var(--rest)', big = '', ph = '', sub = '', rd = '';
    if (B.b.id === 'wimhof') {
      const N = 30, tp = 3, R = 3; rd = `Раунд ${B.round} из ${R}`;
      if (B.ph === 'breathe') { const i = Math.floor(el / tp); if (i >= N) { bPhase('hold'); return; } const f = (el % tp) / tp, inh = f < .5; sc = .55 + .45 * (inh ? ease(f * 2) : ease(1 - (f - .5) * 2)); if (i !== B.li) { B.li = i; beep(inh ? 392 : 330, .05); } big = i + 1; ph = inh ? 'Вдох' : 'Выдох'; sub = 'Глубоко и свободно'; }
      else if (B.ph === 'hold') { sc = .8; col = 'var(--ink)'; big = mmss(el); ph = 'Задержка'; sub = 'Нажми «Вдохнуть», когда захочется'; }
      else { const l = 15 - el; if (l <= 0) { if (B.round < R) { B.round++; bPhase('breathe'); } else { B.done = true; S.breath.push({ t: Date.now(), h: B.holds.map(rnd) }); save(); say('Готово'); render(); } return; } sc = 1; col = 'var(--warn)'; big = Math.ceil(l); ph = 'Держи вдох'; sub = 'Потом спокойный выдох'; }
    } else {
      const seq = B.b.seq, cyc = seq.reduce((a, s) => a + s[1], 0), c = Math.floor(el / cyc) + 1; if (c > B.b.cycles) { B.done = true; say('Готово'); render(); return; }
      let x = el % cyc, k = 0; while (x >= seq[k][1]) { x -= seq[k][1]; k++; }
      const [nm, d, up] = seq[k], f = x / d, prevUp = seq[(k + seq.length - 1) % seq.length][2];
      if (k !== B.lk) { B.lk = k; beep(up ? 523 : 392, .07); }
      sc = nm.startsWith('Вдох') ? .55 + .45 * ease(f) : nm.startsWith('Выдох') ? 1 - .45 * ease(f) : (prevUp ? 1 : .55);
      big = Math.ceil(d - x); ph = nm; rd = `Цикл ${c} из ${B.b.cycles}`; sub = '';
    }
    bub.style.transform = `scale(${sc.toFixed(3)})`; bub.style.borderColor = col; bub.style.background = `color-mix(in srgb, ${col} 16%, transparent)`;
    $('#bBig').textContent = big; $('#bPh').textContent = ph; $('#bSub').textContent = sub; $('#bRd').textContent = rd; const ba = $('#bAir'); if (ba) ba.style.display = B.ph === 'hold' ? 'flex' : 'none';
  }, 60);

  /* ---------- настройки ---------- */
  function vSettings() {
    const p = S.prof;
    const num = (k, l, u = '') => `<div><label class="lbl" for="s-${k}">${l}${u}</label><input id="s-${k}" type="number" inputmode="decimal" value="${p[k]}" data-prof="${k}"></div>`;
    return `${back('today', 'Сегодня')}<h1>Настройки</h1><div class="card"><h3>Профиль</h3><label class="lbl" for="s-name">Имя</label><input id="s-name" value="${esc(p.name)}" data-prof="name" data-str="1"><div class="grid2" style="margin-top:10px">${num('age', 'Возраст')}${num('h', 'Рост', ', см')}${num('target', 'Цель', ', кг')}<div><label class="lbl" for="s-sex">Пол</label><select id="s-sex" data-prof="sex" data-str="1"><option value="m" ${p.sex === 'm' ? 'selected' : ''}>Мужской</option><option value="f" ${p.sex === 'f' ? 'selected' : ''}>Женский</option></select></div></div><h3 style="margin-top:14px">Цель</h3><div class="seg">${GOALS.map(([k, t]) => `<button class="${p.goal === k ? 'on' : ''}" data-act="pset" data-k="goal" data-v="${k}">${t}</button>`).join('')}</div><h3>Тренировок в неделю</h3><div class="seg">${[2, 3, 4, 5].map(k => `<button class="${p.days === k ? 'on' : ''}" data-act="pset" data-k="days" data-v="${k}" data-n="1">${k}</button>`).join('')}</div><h3>Минут на тренировку</h3><div class="seg">${[15, 25, 40].map(k => `<button class="${p.mins === k ? 'on' : ''}" data-act="pset" data-k="mins" data-v="${k}" data-n="1">${k}</button>`).join('')}</div></div><div class="card"><h3>Инвентарь</h3><div class="gap">${D.INV.filter(i => i[0] !== 'chair').map(([k, t]) => `<button class="chip ${p.inv.includes(k) ? 'on' : ''}" data-act="ptog" data-k="inv" data-v="${k}">${t}</button>`).join('')}</div><h3 style="margin-top:14px">Ограничения</h3><div class="gap">${LIMS.map(([k, t]) => `<button class="chip ${p.lim.includes(k) ? 'on' : ''}" data-act="ptog" data-k="lim" data-v="${k}">${t}</button>`).join('')}</div></div><div class="card"><h3>Ступени упражнений</h3><p class="small mute" style="margin-top:0">Приложение поднимает их само, но можно поправить вручную.</p>${['legs', 'hinge', 'push', 'pull', 'core'].map(sl => { const l = ladder(sl), id = pick(sl); return `<div class="row" style="padding:6px 0"><span><b>${SLOTS.find(s => s[0] === sl)[1]}</b><div class="lbl">${id ? esc(D.EX[id].n) : '—'}</div></span><span class="gap"><button class="chip" data-act="lv" data-k="${sl}" data-v="-1" aria-label="Проще">−</button><button class="chip" data-act="lv" data-k="${sl}" data-v="1" aria-label="Сложнее">+</button></span></div>`; }).join('')}</div><div class="card"><label class="row" style="cursor:pointer"><span><b>Голосовые подсказки</b><div class="lbl">Названия упражнений и отдых</div></span><input type="checkbox" data-voice="1" ${S.set.voice ? 'checked' : ''} style="width:24px;min-height:24px"></label></div><div class="card"><h3>Данные</h3><p class="small mute" style="margin-top:0">Всё хранится только на этом телефоне.</p><button class="btn sec" data-act="export">Скачать мои данные</button><button class="btn sec" data-act="newch" style="margin-top:8px">Начать челлендж заново</button>${ui.resetAsk ? `<div class="card warnbox" style="margin:10px 0 0"><b>Удалить все данные?</b><p class="small">Тренировки, вес, питание — всё сотрётся без возможности вернуть.</p><div class="row" style="gap:8px"><button class="btn sec" data-act="resetno">Отмена</button><button class="btn" data-act="resetyes">Удалить</button></div></div>` : '<button class="btn sec" data-act="reset" style="margin-top:8px;color:var(--acc)">Сбросить всё</button>'}</div><p class="lbl">«Форма» не заменяет врача. При болях и хронических заболеваниях посоветуйся со специалистом.</p>`;
  }

  /* ---------- события ---------- */
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-act]'); if (!b || b.disabled) return;
    const a = b.dataset.act, v = b.dataset.v;
    const A = {
      go: () => go(v), back: () => go(v), hback: () => { if (history.length > 1) history.back(); else go('body'); },
      obset: () => { ui.ob[b.dataset.k] = b.dataset.n ? +v : v; render(); },
      obtog: () => { const arr = ui.ob[b.dataset.k], i = arr.indexOf(v); if (i < 0) arr.push(v); else arr.splice(i, 1); render(); },
      obprev: () => { ui.obStep--; render(); }, obnext: () => { if (ui.obStep === 1 && ui.ob.goal === 'cut' && ui.ob.target >= ui.ob.w) ui.ob.target = Math.round(ui.ob.w * .9); if (ui.obStep === 1 && ui.ob.goal === 'bulk' && ui.ob.target <= ui.ob.w) ui.ob.target = Math.round(ui.ob.w * 1.08); if (ui.obStep >= 5) finishOnb(); else { ui.obStep++; render(); $('#scr').scrollTop = 0; } },
      start: () => startWorkout(+v), quit: () => { W = null; go('today'); }, skip: () => { if (cur().k === 'ex' && cur().sec && W.run) { W.run = false; logSet(Math.max(1, rnd(cur().sec - W.left))); } else stepNext(); },
      addrest: () => { W.end += 15000; W.left += 15; render(); }, setdone: () => { W.stage = 'log'; render(); },
      rep: () => { W.reps = clamp(W.reps + +v, 0, 200); render(); }, logreps: () => logSet(W.reps),
      tgo: () => { W.left = cur().sec; W.end = Date.now() + W.left * 1000; W.run = true; beep(880, .08); render(); },
      tpause: () => { if (W.run) { W.left = (W.end - Date.now()) / 1000; W.run = false; } else { W.end = Date.now() + W.left * 1000; W.run = true; } render(); },
      feel: () => { W.feel = v; const ups = feelMsg(v); W.msg = ups.length ? 'Повышаем: ' + ups.map(([sl, id]) => sl ? D.EX[id].n : D.EX[id].n + ' +5 с').join(', ') + '.' : v === 'hard' ? 'Оставим ту же нагрузку — закрепим технику.' : 'Отлично, продолжаем по плану.'; render(); },
      finish: () => finishWorkout(),
      mus: () => { ui.mus = v; render(); }, bseg: () => { ui.bseg = v; render(); }, exf: () => { ui.exf = v; render(); },
      lessondone: () => { if (!S.lessons.includes(v)) S.lessons.push(v); save(); render(); },
      fday: () => { ui.fd = dk(addDays(pd(ui.fd), +v)); ui.sel = null; render(); },
      water: () => { const d = route() === 'food' ? ui.fd : dk(); S.water[d] = Math.max(0, (S.water[d] || 0) + +v); save(); render(); },
      meal: () => { ui.meal = v; render(); }, fsel: () => { ui.sel = +v; const r = $('#fres'); if (r) r.innerHTML = foodRes(); },
      fcancel: () => { ui.sel = null; const r = $('#fres'); if (r) r.innerHTML = foodRes(); },
      fadd: () => { const f = allFoods()[ui.sel], g = parseFloat(($('#fg') || {}).value) || 0; if (!f || !g) return; const q = g / 100; (S.food[ui.fd] = S.food[ui.fd] || []).push({ n: f[0], g, m: ui.meal, k: f[1] * q, p: f[2] * q, f: f[3] * q, c: f[4] * q }); ui.sel = null; ui.q = ''; save(); render(); },
      fdel: () => { S.food[ui.fd].splice(+v, 1); save(); render(); },
      cfood: () => { const n = ($('#cN').value || '').trim(), vals = ['cK', 'cP', 'cF', 'cC'].map(i => parseFloat($('#' + i).value) || 0); if (!n || !vals[0]) return; S.custom.push([n, ...vals]); ui.q = n; save(); render(); },
      rf: () => { ui.rf = v; render(); },
      ate: () => { const r = D.R.find(x => x.id === v), M = rMac(r, ui.kc / rMac(r).k); (S.food[ui.fd] = S.food[ui.fd] || []).push({ n: r.n, g: 0, m: ui.meal, k: M.k, p: M.p, f: M.f, c: M.c }); save(); go('food'); },
      toshop: () => { const r = D.R.find(x => x.id === v), m = ui.kc / rMac(r).k; r.ing.forEach(([i, g]) => { const n = D.F[i][0], ex = S.shop.find(x => x.n === n && !x.done); if (ex) ex.g += g * m; else S.shop.push({ n, g: g * m, done: false }); }); save(); go('shop'); },
      shopclear: () => { S.shop = S.shop.filter(x => !x.done); save(); render(); },
      wsave: () => { const w = parseFloat(($('#wIn') || {}).value); if (!w || w < 30 || w > 300) return; S.wt = S.wt.filter(x => x.d !== dk()); S.wt.push({ d: dk(), w }); save(); render(); },
      msave: () => { const o = { d: dk() }; let any = false; ['waist', 'chest', 'hips'].forEach(k => { const x = parseFloat(($('#m-' + k) || {}).value); if (x) { o[k] = x; any = true; } }); if (!any) return; S.meas = S.meas.filter(x => x.d !== o.d); S.meas.push(o); save(); render(); },
      usetdee: () => { S.tdee = +v; save(); render(); },
      tt: () => { if (T.done) tBuild(); if (T.run) { T.left = (T.end - Date.now()) / 1000; T.run = false; } else { T.end = Date.now() + T.left * 1000; T.run = true; beep(880, .08); } render(); },
      treset: () => { tBuild(); render(); }, tpre: () => { T.pre = +v; T.cfg = PRE[+v].slice(1); tBuild(); render(); },
      bstart: () => bStart(v), bair: () => { if (B && B.ph === 'hold') { B.holds.push((performance.now() - B.t0) / 1000); bPhase('recover'); } }, bend: () => { try { speechSynthesis.cancel(); } catch (e) { } B = null; render(); },
      pset: () => { S.prof[b.dataset.k] = b.dataset.n ? +v : v; save(); render(); },
      ptog: () => { const arr = S.prof[b.dataset.k], i = arr.indexOf(v); if (i < 0) arr.push(v); else arr.splice(i, 1); save(); render(); },
      lv: () => { const sl = b.dataset.k, l = ladder(sl).length; S.lv[sl] = clamp(clamp(S.lv[sl] || 0, 0, l - 1) + +v, 0, Math.max(0, l - 1)); save(); render(); },
      export: () => { try { const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }), u = URL.createObjectURL(blob), l = document.createElement('a'); l.href = u; l.download = 'forma-' + dk() + '.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); } catch (e) { } },
      newch: () => { S.chStart = dk(); save(); go('today'); },
      reset: () => { ui.resetAsk = true; render(); }, resetno: () => { ui.resetAsk = false; render(); },
      resetyes: () => { try { localStorage.removeItem(KEY); } catch (e) { } S = blank(); ui.resetAsk = false; W = null; location.hash = 'onb'; render(); }
    };
    if (A[a]) A[a]();
  });
  document.addEventListener('input', ev => {
    const t = ev.target, d = t.dataset;
    if (d.ob) { ui.ob[d.ob] = d.ob === 'name' ? t.value : +t.value; const el = $('#ob-' + d.ob); if (el) el.textContent = t.value + (d.u || ''); }
    else if (t.id === 'fq') { ui.q = t.value; ui.sel = null; $('#fres').innerHTML = foodRes(); }
    else if (d.kc) { ui.kc = +t.value; const r = D.R.find(x => x.id === ui.kcFor), m = ui.kc / rMac(r).k, M = rMac(r, m); $('#kcv').textContent = ui.kc; $('#kcm').innerHTML = `<span>Б <b>${rnd(M.p)}</b> г</span><span>Ж <b>${rnd(M.f)}</b> г</span><span>У <b>${rnd(M.c)}</b> г</span>`; $('#kci').innerHTML = r.ing.map(([i, g]) => `<div class="row"><span>${esc(D.F[i][0])}</span><b class="num">${rnd(g * m)} г</b></div>`).join(''); }
    else if (d.tc != null) { T.cfg[+d.tc] = Math.max(+d.tc === 3 ? 1 : 0, parseInt(t.value) || 0); if (+d.tc === 1) T.cfg[1] = Math.max(5, T.cfg[1]); if (!T.run) { tBuild(); tPaint(); } }
  });
  document.addEventListener('change', ev => {
    const t = ev.target, d = t.dataset;
    if (d.prof) { S.prof[d.prof] = d.str ? t.value : (parseFloat(t.value) || S.prof[d.prof]); save(); }
    else if (d.shop != null) { S.shop[+d.shop].done = t.checked; save(); render(); }
    else if (d.voice) { S.set.voice = t.checked; save(); }
    else if (d.bsafe) { ui.bsafe = t.checked; render(); }
  });
  document.addEventListener('keydown', ev => { if (ev.code === 'Space' && B && B.ph === 'hold' && route() === 'breath') { ev.preventDefault(); B.holds.push((performance.now() - B.t0) / 1000); bPhase('recover'); } });

  lastRoute = route(); render();
  try { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js'); } catch (e) { }
})();
