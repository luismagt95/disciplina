"use strict";
/* Disciplina para iPhone (app web instalable). Misma lógica y formato de datos que la app de Android. */

// ======================= Modelo =======================
const ALL_DAYS = [1, 2, 3, 4, 5, 6, 7];
const DI = ["", "L", "M", "X", "J", "V", "S", "D"];
const DOW = ["", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
const MON = ["", "ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const TOMATO = "#e8442e", PURPLE = "#5f3dc4", AMBER = "#f2a900";
const SPORTS = [
  {id: "gym", name: "Gimnasio", color: "#e8442e", unit: ""},
  {id: "run", name: "Running", color: "#2b8a3e", unit: "km"},
  {id: "swim", name: "Natación", color: "#1971c2", unit: "m"},
];
const sportInfo = id => SPORTS.find(s => s.id === id);
const PALETTE = ["#1c9bd8", "#5f3dc4", "#d6336c", "#f76707", "#a61e4d", "#0c8599", "#9775fa", "#ff8787", "#f2a900", "#2b8a3e", "#1971c2", "#862e9c", "#e67700", "#5c940d"];
const MOOD_C = ["#e03131", "#f76707", "#fab005", "#82c91e", "#2f9e44"];
const ANIMO = ["Fatal", "Mal", "Normal", "Bien", "Genial"];
const DESCANSO = ["Agotado", "Cansado", "Regular", "Descansado", "Como nuevo"];
const FACES = ["😫", "🙁", "😐", "🙂", "😄"];
const ZONES = {1: "Cocina, 20 min", 2: "Baño, 20 min", 3: "Lavadora, tender y platos", 4: "Dormitorio y ropa, 20 min", 5: "Repaso rápido, 15 min", 6: "Limpieza grande, 12:30"};

const H = (k, name, short, sub, color, o = {}) => Object.assign({k, name, short, sub, color, type: "CHECK", extra: false, plan: false, target: 0, days: ALL_DAYS.slice(), subByDay: {}, time: null}, o);
const suggestions = bed => [
  H("agua", "Agua", "Agua", "8 vasos, unos 2 litros", "#1c9bd8", {type: "COUNT", target: 8}),
  H("dormir", "En la cama antes de las " + bed, "Dormir", "Para dormir 7 h o más", "#5f3dc4"),
  H("pantallas", "Sin pantallas 30 min antes de dormir", "Sin pantallas", "Móvil a cargar fuera de la cama", "#d6336c"),
  H("casera", "Comida casera", "Comida casera", "Nada de pedir comida a domicilio", "#f76707"),
  H("leer", "Leer 15 min", "Leer", "Papel o e-reader, no el móvil", "#0c8599"),
  H("alcohol", "Sin alcohol", "Sin alcohol", "De lunes a jueves", "#a61e4d", {days: [1, 2, 3, 4]}),
  H("casa", "Tarea de casa", "Casa", "20 minutos de orden y limpieza", "#f2a900", {plan: true, days: [1, 2, 3, 4, 5, 6]}),
  H("estudio", "Estudiar", "Estudiar", "Bloque de estudio sin móvil", "#862e9c"),
  H("meditar", "Meditar", "Meditar", "Aunque sean 5 minutos", "#9775fa", {extra: true}),
  H("dibujar", "Dibujar o actividad manual", "Dibujar", "Lo que sea con las manos, sin pantalla", "#ff8787", {extra: true}),
  H("fumar", "Fumar", "Tabaco", "Resta un punto", "#12a594", {type: "PENALTY"}),
];
const defaultReminders = () => ({morningOn: true, morningTime: "09:00", morningWeekdays: true, nightOn: true, nightTime: "22:00",
  bedTime: "00:00", screensOn: true, weeklyOn: true, weeklyDay: 7, weeklyTime: "19:55", eventsOn: true, sportOn: true, calLeadMin: 10});
const defaultBlocks = () => [{id: "pierna", name: "Pierna"}, {id: "pecho", name: "Pecho y hombro"}, {id: "espalda", name: "Espalda, bíceps y tríceps"}];
const E = (id, name, sets, target) => ({id, name, sets, target});
const defaultRoutine = () => ({
  pierna: [E("prensa", "Prensa de piernas", 3, "12"), E("goblet", "Sentadilla goblet", 3, "10"), E("pmr", "Peso muerto rumano con mancuernas", 3, "10"),
    E("extcuad", "Extensión de cuádriceps en máquina", 3, "12"), E("femoral", "Curl femoral en máquina", 3, "12"), E("gemelos", "Elevación de gemelos", 3, "15")],
  pecho: [E("pressb", "Press de banca con mancuernas", 3, "10"), E("inclin", "Press inclinado con mancuernas", 3, "10"), E("contractor", "Aperturas en máquina (contractor)", 3, "12"),
    E("militar", "Press militar con mancuernas", 3, "10"), E("laterales", "Elevaciones laterales", 3, "12"), E("facepull", "Face pull en polea", 2, "15")],
  espalda: [E("jalon", "Jalón al pecho", 3, "10"), E("remoM", "Remo en máquina sentado", 3, "10"), E("remo1", "Remo con mancuerna a una mano", 3, "10 por brazo"),
    E("curl", "Curl de bíceps con mancuernas", 3, "12"), E("martillo", "Curl martillo", 2, "12"), E("triceps", "Extensión de tríceps en polea", 3, "12"), E("fondosM", "Fondos en máquina", 2, "12")],
});
const newId = p => p + Date.now().toString(36) + Math.floor(Math.random() * 90 + 10);

// ======================= Almacenamiento =======================
const KEY = "disciplina-data";
let D = load();
function emptyData() { return {app: "disciplina", version: 2, config: null, days: {}, gym: {}, run: {}, swim: {}, blocks: defaultBlocks(), routine: defaultRoutine()}; }
function load() {
  try { const t = localStorage.getItem(KEY); if (t) return normalize(JSON.parse(t)); } catch (e) {}
  return emptyData();
}
function normalize(o) {
  const d = emptyData();
  if (o && typeof o === "object") {
    if (o.config && typeof o.config === "object") {
      const c = o.config;
      d.config = {name: String(c.name || ""), habits: (c.habits || []).map(h => Object.assign(H("", "", "", "", "#0c8599"), h, {days: (h.days || ALL_DAYS).slice(), subByDay: h.subByDay || {}})).filter(h => h.k),
        sports: (c.sports || []).filter(s => sportInfo(s.id)), reminders: Object.assign(defaultReminders(), c.reminders || {})};
    }
    ["days", "gym", "run", "swim"].forEach(k => { if (o[k] && typeof o[k] === "object") d[k] = o[k]; });
    if (Array.isArray(o.blocks) && o.blocks.length) d.blocks = o.blocks;
    if (o.routine && typeof o.routine === "object" && d.blocks.some(b => o.routine[b.id])) d.routine = o.routine;
    Object.values(d.gym).forEach(g => { g.day = ({A: "pierna", B: "pecho", C: "espalda"})[g.day] || g.day; g.sets = g.sets || {}; });
  }
  return d;
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { toast("No se pudo guardar. ¿Memoria llena?"); } }

// ======================= Fechas =======================
const pad = n => String(n).padStart(2, "0");
const key = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
const addDays = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; };
const dow = d => (d.getDay() + 6) % 7 + 1; // 1 = lunes
const monday = d => addDays(d, 1 - dow(d));
const parseKey = k => { const [y, m, dd] = k.split("-").map(Number); return new Date(y, m - 1, dd); };
const short = k => Number(k.slice(8)) + "/" + Number(k.slice(5, 7));
const fmtNum = x => x == null || x === "" ? "" : String(Math.round(x * 100) / 100).replace(".", ",");
const num = v => { if (v == null || v === "") return null; const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) && n >= 0 && n < 100000 ? Math.round(n * 100) / 100 : null; };
const fmt1 = x => x.toFixed(1).replace(".", ",");
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);
const toMin = t => { const [h, m] = String(t || "0:0").split(":").map(Number); return (h || 0) * 60 + (m || 0); };
const fmtT = m => { m = ((m % 1440) + 1440) % 1440; return Math.floor(m / 60) + ":" + pad(m % 60); };

// ======================= Hábitos y puntuación =======================
function habits() {
  const c = D.config; if (!c) return [];
  const sp = c.sports.map(s => { const i = sportInfo(s.id); return H(s.id, i.name, i.name, s.time, i.color, {plan: true, days: s.days, sport: s.id}); });
  return sp.concat(c.habits.filter(h => !h.sport));
}
const core = () => habits().filter(h => !h.extra && h.type !== "PENALTY");
const extras = () => habits().filter(h => h.extra && h.type !== "PENALTY");
const penalties = () => habits().filter(h => h.type === "PENALTY");
const counters = () => habits().filter(h => h.type === "COUNT");
const applies = (h, d) => h.days.includes(dow(d));
const rec = d => D.days[key(d)];
function done(h, r) {
  if (!r) return false;
  if (h.type === "COUNT") return Number(r[h.k] || 0) >= Math.max(1, h.target);
  if (h.type === "PENALTY") return r[h.k] === false;
  return r[h.k] === true;
}
function stats(d) {
  const r = rec(d), hs = core().filter(h => applies(h, d));
  const ok = hs.filter(h => done(h, r)).length, bonus = extras().filter(h => applies(h, d) && done(h, r)).length;
  const smoke = penalties().filter(h => r && r[h.k] === true).length;
  return {tot: hs.length, ok, bonus, smoke, net: ok + bonus - smoke};
}
const pending = d => core().filter(h => applies(h, d) && !done(h, rec(d)));
function penaltyStreak(k) {
  let n = 0, d = today(); const t = key(d);
  for (let i = 0; i < 400; i++) { const v = (rec(d) || {})[k]; if (v === false) n++; else if (!(v === undefined && key(d) === t)) break; d = addDays(d, -1); }
  return n;
}
function streak(h) {
  if (h.type === "PENALTY") return penaltyStreak(h.k);
  let n = 0, d = today(); const t = key(d);
  for (let i = 0; i < 400; i++) { if (applies(h, d)) { if (done(h, rec(d))) n++; else if (key(d) !== t) break; } d = addDays(d, -1); }
  return n;
}
function bestStreak(h) {
  const ks = Object.keys(D.days).sort(); if (!ks.length) return 0;
  let d = parseKey(ks[0]), best = 0, cur = 0; const t = today();
  while (d <= t) {
    if (h.type === "PENALTY") { const v = (rec(d) || {})[h.k]; if (v === false) { cur++; best = Math.max(best, cur); } else if (v === true || key(d) !== key(t)) cur = 0; }
    else if (applies(h, d)) { if (done(h, rec(d))) { cur++; best = Math.max(best, cur); } else if (key(d) !== key(t)) cur = 0; }
    d = addDays(d, 1);
  }
  return best;
}
function perfectStreak() {
  let n = 0, d = today();
  for (let i = 0; i < 400; i++) { const s = stats(d); if (s.tot && s.net >= .8 * s.tot) n++; else if (i > 0) break; d = addDays(d, -1); }
  return n;
}
const firstKey = () => Object.keys(D.days).sort()[0] || key(today());
function pctRange(from, to) {
  let ok = 0, tot = 0; const tk = key(today()), fk = firstKey();
  for (let d = from; d <= to; d = addDays(d, 1)) if (key(d) >= fk) core().filter(h => applies(h, d)).forEach(h => { const dn = done(h, rec(d)); if (dn || key(d) !== tk) { tot++; if (dn) ok++; } });
  return tot ? Math.round(ok / tot * 100) : null;
}
function habitPct30(h) {
  let a = 0, b = 0; const t = today(), fk = firstKey();
  for (let i = 0; i < 30; i++) {
    const d = addDays(t, -i), r = rec(d);
    if (key(d) < fk) break;
    if (h.type === "PENALTY") { const v = (r || {})[h.k]; if (v === true || v === false) { b++; if (v === false) a++; } continue; }
    if (!applies(h, d)) continue; const dn = done(h, r); if (dn || i > 0) { b++; if (dn) a++; }
  }
  return b ? Math.round(a / b * 100) : 0;
}
function avgScale(f) { const v = []; for (let i = 0; i < 30; i++) { const x = (rec(addDays(today(), -i)) || {})[f]; if (x) v.push(x); } return v.length ? v.reduce((a, b) => a + b) / v.length : null; }

// Gimnasio
const filled = x => x && (x.kg != null || x.r != null);
const hasSets = g => g && Object.values(g.sets || {}).some(a => a.some(filled));
const blockName = id => (D.blocks.find(b => b.id === id) || {name: id}).name;
function blockFor(d) {
  const ids = D.blocks.map(b => b.id), k = key(d), g = D.gym[k];
  if (g && ids.includes(g.day)) return g.day;
  const last = Object.keys(D.gym).filter(x => x < k && hasSets(D.gym[x]) && ids.includes(D.gym[x].day)).sort().pop();
  if (!last) return ids[0];
  return ids[(ids.indexOf(D.gym[last].day) + 1) % ids.length];
}
const sessionsWith = (id, before) => Object.keys(D.gym).filter(k => (!before || k < before) && (D.gym[k].sets[id] || []).some(filled)).sort();
function topSet(a) { let b = null; (a || []).filter(filled).forEach(x => { if (!b || (x.kg || 0) > (b.kg || 0) || ((x.kg || 0) === (b.kg || 0) && (x.r || 0) > (b.r || 0))) b = x; }); return b; }
const volume = g => Object.values(g.sets || {}).flat().reduce((s, x) => s + (x.kg || 0) * (x.r || 0), 0);
const exName = id => (Object.values(D.routine).flat().find(e => e.id === id) || {name: id}).name;
function habitSub(h, d) {
  if (h.sport === "gym") return "Toca " + blockName(blockFor(d)).toLowerCase() + ", " + h.sub;
  if (h.sport) return "A las " + h.sub;
  return (h.subByDay && h.subByDay[dow(d)]) || h.sub || "";
}
// Cardio
const cardioSessions = sp => Object.keys(D[sp] || {}).filter(k => { const c = D[sp][k]; return c && (c.dist != null || c.min != null); }).sort();
const pace = (sp, c) => c && c.dist > 0 && c.min > 0 ? (sp === "swim" ? c.min / (c.dist / 100) : c.min / c.dist) : null;
const fmtPace = p => { if (p == null) return ""; const t = Math.round(p * 60); return Math.floor(t / 60) + ":" + pad(t % 60); };
const paceUnit = sp => sp === "swim" ? "min/100 m" : "min/km";

function markDay(k, hk) { D.days[k] = Object.assign({}, D.days[k] || {}); if (D.days[k][hk] !== true) D.days[k][hk] = true; }

function sargeMsg(sel) {
  const t = today();
  if (key(sel) !== key(t)) return "Estás rellenando el " + sel.getDate() + "/" + (sel.getMonth() + 1) + ". Sé honesto: si no lo hiciste, no lo marques.";
  const s = stats(sel); if (!s.tot) return "Sin hábitos para hoy. Añádelos en Ajustes.";
  const p = s.tot - s.ok, now = new Date(), h = now.getHours(), hm = h + ":" + pad(now.getMinutes()), nowM = h * 60 + now.getMinutes();
  if (!p) return s.smoke ? "Todo lo demás hecho, pero has restado. Mañana, día limpio." : "Todo hecho. Así se hace. Mañana, lo mismo.";
  for (const sp of habits().filter(x => x.sport && applies(x, sel) && !done(x, rec(sel)))) {
    if (nowM > toMin(sp.sub) + 90 && h < 22 && toMin(sp.sub) < 22 * 60) return "Son las " + hm + " y " + sp.name.toLowerCase() + " sigue sin marcar. O vas ahora o el domingo me lo explicas.";
  }
  if (h >= 22) return "Te quedan " + p + ". Haz en 10 minutos las que se puedan y a la cama antes de las " + D.config.reminders.bedTime + ".";
  if (h < 12) return "Hoy tienes " + s.tot + " cosas. Empieza por la más fácil y no pares.";
  return "Llevas " + s.ok + " de " + s.tot + ". No negocies contigo mismo: la siguiente, ya.";
}

function insights() {
  const out = [], t = today(), win = []; for (let i = 1; i <= 60; i++) win.push(addDays(t, -i));
  const found = [];
  const cmp = (label, pick, val, what, labels) => {
    const y = [], n = [];
    win.forEach(d => { const p = pick(d); if (p == null) return; const v = val(d); if (!v) return; (p ? y : n).push(v); });
    if (y.length >= 3 && n.length >= 3) { const a = y.reduce((s, x) => s + x) / y.length, b = n.reduce((s, x) => s + x) / n.length;
      if (Math.abs(a - b) >= .4) found.push([Math.abs(a - b), label + ", tu " + what + " medio es " + fmt1(a) + " (" + labels[Math.min(4, Math.max(0, Math.round(a) - 1))] + ") frente a " + fmt1(b) + " cuando no."]); }
  };
  habits().filter(h => h.type !== "PENALTY").forEach(h => {
    const pick = d => !applies(h, d) || !rec(d) ? null : done(h, rec(d));
    cmp("Cuando cumples «" + h.short + "»", pick, d => (rec(addDays(d, 1)) || {}).descanso, "descanso del día siguiente", DESCANSO);
    cmp("Los días que cumples «" + h.short + "»", pick, d => (rec(d) || {}).animo, "ánimo", ANIMO);
  });
  penalties().forEach(h => cmp("Los días que marcas «" + h.short + "»", d => { const v = (rec(d) || {})[h.k]; return v === true || v === false ? v : null; }, d => (rec(d) || {}).animo, "ánimo", ANIMO));
  found.sort((a, b) => b[0] - a[0]).slice(0, 3).forEach(f => out.push(f[1]));
  const closed = Object.keys(D.days).filter(k => k >= key(addDays(t, -30)) && k < key(t)).length;
  if (closed >= 7 && core().length) {
    const ps = core().map(h => [h, habitPct30(h)]).sort((a, b) => a[1] - b[1]);
    if (ps[0][1] < 70) out.push("Tu punto débil este mes: " + ps[0][0].short + " (" + ps[0][1] + " %). Ahí es donde hay que apretar.");
    const best = ps[ps.length - 1]; if (best[1] >= 80) out.push("Tu punto fuerte: " + best[0].short + " (" + best[1] + " %). Eso ya es costumbre, no lo sueltes.");
  }
  penalties().forEach(h => {
    let a = 0, b = 0; for (let i = 0; i < 60; i++) if ((rec(addDays(t, -i)) || {})[h.k] === true) { if (i < 30) a++; else b++; }
    if (b > 0 && a < b) out.push("«" + h.short + "»: " + a + " días en los últimos 30, frente a " + b + " en los 30 anteriores. Vas bien.");
    if (a > b && a >= 3) out.push("«" + h.short + "»: " + a + " días en los últimos 30, más que los 30 anteriores (" + b + "). Atención.");
  });
  if (hasSport("gym")) [...new Set(Object.values(D.routine).flat().map(e => e.id))].forEach(id => {
    const ss = sessionsWith(id); if (ss.length < 3) return;
    const f = (topSet(D.gym[ss[0]].sets[id]) || {}).kg, l = (topSet(D.gym[ss[ss.length - 1]].sets[id]) || {}).kg;
    if (f != null && l != null && l > f) out.push(exName(id) + ": de " + fmtNum(f) + " a " + fmtNum(l) + " kg en " + ss.length + " sesiones.");
  });
  ["run", "swim"].filter(hasSport).forEach(sp => {
    const ps = cardioSessions(sp).map(k => pace(sp, D[sp][k])).filter(x => x != null);
    if (ps.length >= 4) { const h2 = Math.floor(ps.length / 2), e = ps.slice(0, h2).reduce((a, b) => a + b) / h2, l = ps.slice(-h2).reduce((a, b) => a + b) / h2;
      if (l < e * .97) out.push(sportInfo(sp).name + ": tu ritmo ha bajado de " + fmtPace(e) + " a " + fmtPace(l) + " " + paceUnit(sp) + ". Más rápido."); }
  });
  if (!out.length) out.push("Aún no hay datos suficientes. Con un par de semanas apuntando todo, aquí saldrán tus patrones.");
  return out;
}
const hasSport = id => !!(D.config && D.config.sports.some(s => s.id === id));

// ======================= Interfaz =======================
const $ = id => document.getElementById(id);
let tab = "hoy", sel = today(), statsTab = 0, sportSel = null, gymEdit = false, statsBlock = null;
let setup = null; // estado del asistente de configuración

function toast(t) { const el = document.createElement("div"); el.className = "toast"; el.textContent = t; document.body.appendChild(el); setTimeout(() => el.remove(), 3200); }

function dateNav() {
  const isT = key(sel) === key(today());
  return '<div class="nav"><button class="hb" data-a="prev">‹</button><span class="day">' + (isT ? "Hoy, " : "") + DOW[dow(sel)] + " " + sel.getDate() + " " + MON[sel.getMonth() + 1] +
    '</span><button class="hb" data-a="next"' + (isT ? " disabled" : "") + '>›</button>' + (isT ? "" : '<button class="hb" data-a="today">Hoy</button>') + '</div>';
}
const grp = (a, b) => '<div class="grp"><span>' + a + '</span>' + (b ? '<span>' + b + '</span>' : '') + '</div>';

function render() {
  if (!D.config || setup) { renderSetup(); $("tabs").style.display = "none"; return; }
  $("tabs").style.display = "";
  $("tabs").innerHTML = [["hoy", "✓", "Hoy"], ["deporte", "♥", "Deporte"], ["progreso", "★", "Progreso"], ["ajustes", "⚙", "Ajustes"]]
    .map(([id, ic, l]) => '<button class="' + (tab === id ? "on" : "") + '" data-tab="' + id + '"><span>' + ic + '</span>' + l + '</button>').join("");
  const a = document.activeElement, typing = a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA") && a.closest("#app");
  if (typing && a.dataset.keep) return; // no repintar mientras se escribe
  const sy = window.scrollY;
  $("app").innerHTML = tab === "hoy" ? viewToday() : tab === "deporte" ? viewSport() : tab === "progreso" ? viewStats() : viewSettings();
  window.scrollTo(0, sy);
}

// ---------- Hoy ----------
function viewToday() {
  const r = rec(sel) || {}, s = stats(sel);
  let h = '<header class="top"><h1>Hoja del día</h1>' + dateNav() +
    '<div class="score"><div class="big">' + s.ok + '<small>/' + s.tot + '</small></div><div>' +
    (s.bonus ? '<span class="pill">+' + s.bonus + ' extra</span>' : '') + (s.smoke ? '<span class="pill">−' + s.smoke + '</span>' : '') +
    '<span class="pill">' + s.net + ' puntos</span></div></div><p class="sarge">' + esc(sargeMsg(sel)) + '</p><div class="tape">' +
    core().filter(x => applies(x, sel)).map(x => '<i style="' + (done(x, r) ? "background:" + x.color : "") + '"></i>').join("") +
    extras().filter(x => applies(x, sel)).map(x => '<i class="x" style="' + (done(x, r) ? "background:" + x.color : "") + '"></i>').join("") + '</div></header><div class="wrap">';
  const plan = core().filter(x => x.plan && applies(x, sel)), rest = core().filter(x => !x.plan && applies(x, sel)), ex = extras().filter(x => applies(x, sel));
  if (!habits().length) h += '<p>Aún no tienes hábitos. Añádelos en Ajustes.</p>';
  if (plan.length) h += grp("Plan de hoy") + plan.map(x => habitRow(x, r)).join("");
  if (rest.length) h += grp("Hábitos") + rest.map(x => habitRow(x, r)).join("");
  if (ex.length) h += grp("Extras opcionales", "suman un punto cada uno") + ex.map(x => habitRow(x, r)).join("");
  if (penalties().length) h += grp("Lo que resta", "cada sí, un punto menos") + penalties().map(x => penaltyRow(x, r)).join("");
  h += grp("Cómo ha ido el día", "no puntúa, pero se apunta") + scaleRow("animo", "¿Cómo te has sentido hoy?", r.animo, ANIMO) + scaleRow("descanso", "¿Cómo has dormido y despertado?", r.descanso, DESCANSO) +
    '<label class="sub" for="nota" style="display:block;margin:12px 0 6px">Pensamientos del día</label><textarea id="nota" data-keep="1" maxlength="4000" placeholder="Qué ha salido bien, qué ha costado, qué cambias mañana.">' + esc(r.nota || "") + '</textarea></div>';
  return h;
}
function habitRow(x, r) {
  const st = streak(x), sub = [habitSub(x, sel), x.time ? "aviso " + x.time : ""].filter(Boolean).join(" · ");
  if (x.type === "COUNT") {
    const n = Number(r[x.k] || 0), tg = Math.max(1, x.target);
    return '<div class="card acc' + (done(x, r) ? " on" : "") + '" style="--h:' + x.color + '"><div class="row"><div class="t"><b>' + esc(x.name) + ': ' + n + ' / ' + tg + '</b>' +
      (tg <= 12 ? '<div class="glasses">' + Array.from({length: tg}, (_, i) => '<i class="' + (i < n ? "f" : "") + '"></i>').join("") + '</div>' : '<span class="sub">' + esc(sub) + '</span>') +
      '</div><button class="cnt" data-cnt="' + x.k + '" data-d="-1">−</button><button class="cnt p" data-cnt="' + x.k + '" data-d="1">+</button></div>' +
      (st ? '<div class="sub" style="color:' + x.color + '">' + st + (st === 1 ? ' día seguido' : ' días seguidos') + '</div>' : '') + '</div>';
  }
  const on = done(x, r);
  return '<button class="card acc row' + (on ? " on" : "") + '" style="--h:' + x.color + '" data-chk="' + x.k + '"><span class="bx">' + (on ? "✓" : "") + '</span><span class="t"><b>' + esc(x.name) + '</b>' +
    (sub ? '<span class="sub">' + esc(sub) + '</span>' : '') + '</span>' + (x.extra ? '<span class="plus">+1</span>' : '') + (st ? '<span class="st" style="' + (st >= 3 ? "color:" + x.color : "") + '">' + st + ' d</span>' : '') + '</button>';
}
function penaltyRow(x, r) {
  const v = r[x.k], ss = penaltyStreak(x.k);
  return '<div class="card acc" style="--h:' + (v === true ? "var(--bad)" : x.color) + (v === true ? ";background:color-mix(in srgb,var(--bad) 12%,var(--card))" : "") + '"><div class="row"><div class="t"><b>¿Hoy: ' + esc(x.name.toLowerCase()) + '?</b><span class="sub">' +
    (ss ? ss + (ss === 1 ? " día seguido sin caer" : " días seguidos sin caer") : "Marca sí o no cada día. Sí resta un punto.") + '</span></div>' +
    '<button class="yn' + (v === false ? " sel" : "") + '" style="' + (v === false ? "background:" + x.color : "") + '" data-neg="' + x.k + '" data-v="0">No</button>' +
    '<button class="yn' + (v === true ? " sel" : "") + '" style="' + (v === true ? "background:var(--bad)" : "") + '" data-neg="' + x.k + '" data-v="1">Sí</button></div></div>';
}
function scaleRow(f, q, v, labels) {
  return '<div class="card"><div class="row"><b class="t">' + q + '</b><b style="font-size:13px;color:' + (v ? MOOD_C[v - 1] : "var(--mute)") + '">' + (v ? labels[v - 1] : "Sin marcar") + '</b></div><div class="faces">' +
    [1, 2, 3, 4, 5].map(i => '<button class="' + (v === i ? "sel" : "") + '" style="background:' + MOOD_C[i - 1] + (v === i ? "" : "26") + '" data-sc="' + f + '" data-v="' + i + '" aria-label="' + labels[i - 1] + '">' + FACES[i - 1] + '</button>').join("") + '</div></div>';
}

// ---------- Deporte ----------
function viewSport() {
  const sp = D.config.sports.map(s => s.id);
  if (!sp.length) return '<header class="top"><h1>Deporte</h1></header><div class="wrap"><p>No has elegido deportes. Añádelos en Ajustes › Mi configuración.</p></div>';
  if (!sp.includes(sportSel)) sportSel = sp[0];
  const picker = sp.length > 1 ? '<div class="seg">' + sp.map(id => '<button class="' + (id === sportSel ? "on" : "") + '" data-sport="' + id + '">' + sportInfo(id).name + '</button>').join("") + '</div>' : "";
  return sportSel === "gym" ? viewGym(picker) : viewCardio(sportSel, picker);
}
function viewGym(picker) {
  const k = key(sel), g = D.gym[k], blk = blockFor(sel), exs = D.routine[blk] || [];
  let h = '<header class="top"><h1>Gimnasio</h1>' + picker + dateNav() + '<div class="chips" style="margin-top:12px">' +
    D.blocks.map(b => '<button class="chip' + (b.id === blk ? " on" : "") + '" style="--h:#fff;' + (b.id === blk ? "color:" + TOMATO : "color:#fff") + '" data-blk="' + b.id + '">' + esc(b.name) + '</button>').join("") + '</div></header><div class="wrap">';
  h += '<p style="font-weight:600;margin:0 0 6px">' + (g ? "Hoy: " + esc(blockName(blk)) + ". Queda registrado en tu historial." : "Sugerencia: " + esc(blockName(blk).toLowerCase()) + ", el siguiente al último bloque que hiciste. Elige arriba el que vas a hacer.") + '</p>' +
    '<p class="sub">Con mancuernas, apunta el peso de una. Al apuntar la primera serie, el gimnasio del día queda marcado.</p>' +
    '<div style="text-align:right;margin:8px 0"><button class="btn o sm" data-a="gymedit">' + (gymEdit ? "Terminar de editar" : "Editar bloque y ejercicios") + '</button></div>';
  if (!exs.length) h += '<p>No hay ejercicios en este bloque. Pulsa «Editar» y añade los tuyos.</p>';
  exs.forEach(ex => {
    const cur = (g && g.sets[ex.id]) || [], prev = sessionsWith(ex.id, k), last = prev.length ? D.gym[prev[prev.length - 1]].sets[ex.id] : null;
    const lt = last ? "Última vez: " + last.filter(filled).map(x => (x.kg != null ? fmtNum(x.kg) + " kg × " : "") + fmtNum(x.r)).join(", ") : "Primera vez: elige un peso con el que te sobren 2 o 3 repeticiones";
    h += '<div class="card acc" style="--h:' + TOMATO + '"><div class="row"><b class="t" style="font-size:17px">' + esc(ex.name) + '</b>' +
      (gymEdit ? '<button class="btn o sm" data-exedit="' + ex.id + '">Editar</button><button class="btn o sm red" data-exdel="' + ex.id + '">Quitar</button>' : '') + '</div>' +
      '<p class="sub" style="margin:2px 0 8px">' + ex.sets + ' × ' + esc(ex.target) + ' · ' + esc(lt) + '</p>';
    for (let i = 0; i < ex.sets; i++) {
      const c = cur[i] || {}, l = (last && last[i]) || {};
      h += '<div class="set"><span>Serie ' + (i + 1) + '</span><span class="unit"><input inputmode="decimal" data-keep="1" data-ex="' + ex.id + '" data-i="' + i + '" data-f="kg" value="' + fmtNum(c.kg) + '" placeholder="' + fmtNum(l.kg) + '"><em>kg</em></span>' +
        '<span class="unit"><input inputmode="numeric" data-keep="1" data-ex="' + ex.id + '" data-i="' + i + '" data-f="r" value="' + fmtNum(c.r) + '" placeholder="' + fmtNum(l.r) + '"><em>rep</em></span></div>';
    }
    h += '</div>';
  });
  if (gymEdit) h += '<button class="btn w" data-a="exadd">Añadir ejercicio</button><div style="display:flex;gap:6px;margin-top:6px"><button class="btn o" style="flex:1" data-a="blkren">Renombrar</button><button class="btn o" style="flex:1" data-a="blknew">Nuevo bloque</button>' +
    (D.blocks.length > 1 ? '<button class="btn o red" style="flex:1" data-a="blkdel">Borrar</button>' : '') + '</div>';
  h += '<label class="sub" style="display:block;margin:14px 0 6px">Notas de la sesión</label><textarea id="gnote" data-keep="1" placeholder="Cómo te has sentido, molestias, qué subir la próxima vez…">' + esc((g && g.note) || "") + '</textarea>';
  h += grp("Tu progreso: " + esc(blockName(blk)), "mejor serie por sesión") + exs.map(ex => {
    const all = sessionsWith(ex.id); if (!all.length) return '<div class="card"><b>' + esc(ex.name) + '</b><div class="sub">Aún sin registros.</div></div>';
    const tops = all.map(k2 => [k2, topSet(D.gym[k2].sets[ex.id])]).filter(o => o[1]);
    const best = tops.reduce((m, o) => o[1].kg != null && (m == null || o[1].kg > m) ? o[1].kg : m, null);
    return '<div class="card"><b>' + esc(ex.name) + '</b><div class="chips" style="margin-top:6px">' + tops.slice(-6).map(o => '<span class="chip" style="--h:var(--mute);padding:2px 9px;font-size:13px">' + short(o[0]) + ': ' + (o[1].kg != null ? fmtNum(o[1].kg) + "×" : "") + fmtNum(o[1].r) + '</span>').join("") +
      (best != null ? '<span class="chip" style="padding:2px 9px;font-size:13px">Mejor: ' + fmtNum(best) + ' kg</span>' : '') + '</div></div>';
  }).join("") + '</div>';
  return h;
}
function viewCardio(sp, picker) {
  const info = sportInfo(sp), k = key(sel), c = (D[sp] || {})[k] || {}, all = cardioSessions(sp), p = pace(sp, c);
  const month = all.filter(x => x > key(addDays(today(), -30)));
  const dist = month.reduce((s, x) => s + (D[sp][x].dist || 0), 0), mins = month.reduce((s, x) => s + (D[sp][x].min || 0), 0);
  const best = all.map(x => pace(sp, D[sp][x])).filter(x => x != null).sort((a, b) => a - b)[0];
  return '<header class="top" style="background:' + info.color + '"><h1>' + info.name + '</h1>' + picker + dateNav() + '</header><div class="wrap">' +
    '<p class="sub">Apunta la sesión. Al guardar la distancia o el tiempo, ' + info.name.toLowerCase() + ' del día queda marcado.</p>' +
    '<div class="card acc" style="--h:' + info.color + '"><div class="set" style="grid-template-columns:1fr 1fr"><span class="unit"><input inputmode="decimal" data-keep="1" data-cardio="dist" value="' + fmtNum(c.dist) + '" placeholder="' + (sp === "swim" ? "Metros" : "Kilómetros") + '"><em>' + info.unit + '</em></span>' +
    '<span class="unit"><input inputmode="decimal" data-keep="1" data-cardio="min" value="' + fmtNum(c.min) + '" placeholder="Minutos"><em>min</em></span></div><b id="pace">' + (p != null ? "Ritmo: " + fmtPace(p) + " " + paceUnit(sp) : "El ritmo sale solo con distancia y tiempo.") + '</b></div>' +
    '<textarea id="cnote" data-keep="1" placeholder="Sensaciones, ruta, molestias…">' + esc(c.note || "") + '</textarea>' +
    grp("Resumen", "últimos 30 días") + '<div class="card">' + month.length + ' sesiones · ' + fmtNum(Math.round(dist * 10) / 10) + ' ' + info.unit + ' · ' + Math.round(mins) + ' min' +
    (best != null ? '<div style="color:' + info.color + '">Mejor ritmo: ' + fmtPace(best) + ' ' + paceUnit(sp) + '</div>' : '') + '</div>' +
    grp("Historial", "más recientes primero") + '<div class="card">' + (all.length ? all.slice().reverse().slice(0, 15).map(x => { const s = D[sp][x], d = parseKey(x);
      return '<div class="hist"><span>' + DOW[dow(d)].slice(0, 3) + ' ' + short(x) + '</span><b>' + [s.dist != null ? fmtNum(s.dist) + " " + info.unit : "", s.min != null ? fmtNum(s.min) + " min" : ""].filter(Boolean).join(" · ") + '</b><span class="sub">' + fmtPace(pace(sp, s)) + '</span></div>'; }).join("") : '<span class="sub">Aún no hay sesiones.</span>') + '</div></div>';
}

// ---------- Gráficas (SVG) ----------
function bars(vals, refs, max, labels, color, suffix = "") {
  const n = vals.length, w = 100 / n;
  let s = '<svg viewBox="0 0 100 60" preserveAspectRatio="none" style="height:130px">';
  vals.forEach((v, i) => { const h = 50 * Math.min(1, Math.max(0, v / max)); s += '<rect x="' + (i * w + w * .22) + '" y="' + (55 - h) + '" width="' + (w * .56) + '" height="' + h + '" rx="1" fill="' + color + '"/>';
    if (refs && refs[i] > 0) { const y = 55 - 50 * Math.min(1, refs[i] / max); s += '<line x1="' + (i * w + .5) + '" x2="' + ((i + 1) * w - .5) + '" y1="' + y + '" y2="' + y + '" stroke="currentColor" stroke-opacity=".35" stroke-width=".6"/>'; } });
  s += '</svg>';
  const row = arr => '<div style="display:grid;grid-template-columns:repeat(' + n + ',1fr);font-size:11px;text-align:center;line-height:1.2">' + arr.map(x => '<span>' + x + '</span>').join("") + '</div>';
  return row(vals.map(v => v > 0 ? Math.round(v) + suffix : "")) + s + row(labels);
}
function line(series, min, max, labels, h = 140) {
  const rng = (max - min) || 1;
  let s = '<svg viewBox="0 0 100 50" preserveAspectRatio="none" style="height:' + h + 'px">';
  for (let g = 0; g <= 4; g++) s += '<line x1="0" x2="100" y1="' + (2 + g * 11.5) + '" y2="' + (2 + g * 11.5) + '" stroke="currentColor" stroke-opacity=".12" stroke-width=".4"/>';
  series.forEach(([vals, color]) => {
    const step = vals.length > 1 ? 100 / (vals.length - 1) : 0, pts = [];
    vals.forEach((v, i) => { if (v != null) pts.push([i * step, 48 - 46 * Math.min(1, Math.max(0, (v - min) / rng))]); });
    if (pts.length) s += '<polyline fill="none" stroke="' + color + '" stroke-width="1" vector-effect="non-scaling-stroke" style="stroke-width:2.5px" points="' + pts.map(p => p.join(",")).join(" ") + '"/>';
  });
  s += '</svg><div style="display:flex;justify-content:space-between;font-size:11px;color:var(--mute)">' + labels.map(l => '<span>' + l + '</span>').join("") + '</div>';
  return s;
}
const bs = (big, lbl, c) => '<div class="bs" style="--h:' + c + '"><b>' + big + '</b><span>' + lbl + '</span></div>';
const pr = (lbl, pct, c, right) => '<div class="pr" style="--h:' + c + '"><span>' + esc(lbl) + '</span><span class="tr"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i></span><span class="v">' + pct + ' %</span><span class="r">' + (right || "") + '</span></div>';
const empty = t => '<div class="sub" style="padding:6px 0">' + t + '</div>';

function viewStats() {
  let h = '<header class="top"><h1>Progreso</h1><p class="lead">Gráficas calculadas en el móvil con tus propios datos.</p><div class="seg">' +
    ["Hábitos", "Deporte", "Diario"].map((t, i) => '<button class="' + (statsTab === i ? "on" : "") + '" data-st="' + i + '">' + t + '</button>').join("") + '</div></header><div class="wrap">';
  h += statsTab === 0 ? statsHabits() : statsTab === 1 ? statsSport() : statsDiary();
  return h + '</div>';
}
function statsHabits() {
  const t = today(), pen = penalties()[0];
  let h = '<div class="stats3">' + bs(perfectStreak(), "días seguidos con el 80 % o más", TOMATO) + bs((pctRange(addDays(t, -6), t) || 0) + " %", "cumplido en 7 días", AMBER) +
    (pen ? bs(penaltyStreak(pen.k), "días seguidos sin " + esc(pen.short.toLowerCase()), pen.color) : bs((pctRange(addDays(t, -29), t) || 0) + " %", "cumplido en 30 días", "#12a594")) + '</div>';
  // calendario de 12 semanas
  const start = addDays(monday(t), -77);
  h += grp("Calendario de las últimas 12 semanas", "% cumplido por día") + '<div class="card"><div class="hm">';
  for (let r = 0; r < 7; r++) {
    h += '<span>' + DI[r + 1] + '</span>';
    for (let w = 0; w < 12; w++) { const d = addDays(start, w * 7 + r); let st = "";
      if (d > t) st = "background:transparent"; else if (rec(d)) { const s = stats(d), p = s.tot ? Math.max(0, Math.min(1, s.net / s.tot)) : 0; st = "background:" + TOMATO + ";opacity:" + (.15 + .85 * p).toFixed(2); }
      h += '<i style="' + st + (key(d) === key(t) ? ";outline:2px solid var(--ink)" : "") + '"></i>'; }
  }
  h += '</div><div class="sub" style="display:flex;justify-content:space-between;margin-top:6px"><span>' + short(key(start)) + '</span><span>Más intenso = más cumplido</span><span>hoy</span></div></div>';
  const d30 = []; for (let i = 29; i >= 0; i--) d30.push(addDays(t, -i));
  const pts = d30.map(d => rec(d) || key(d) === key(t) ? stats(d).net : null);
  const avg = pts.map((_, i) => { const w = pts.slice(Math.max(0, i - 6), i + 1).filter(x => x != null); return w.length ? w.reduce((a, b) => a + b) / w.length : null; });
  h += grp("Puntos de los últimos 30 días", "gris = media de 7 días") + '<div class="card">' + (pts.filter(x => x != null).length < 2 ? empty("La línea aparece en cuanto tengas dos días apuntados.") :
    line([[pts, TOMATO], [avg, "#999"]], 0, Math.max(10, Math.max(...pts.filter(x => x != null)) + 1), [short(key(d30[0])), short(key(d30[15])), short(key(d30[29]))])) + '</div>';
  const d7 = []; for (let i = 6; i >= 0; i--) d7.push(addDays(t, -i));
  const s7 = d7.map(stats), mx = Math.max(1, ...s7.map(s => Math.max(s.tot + 2, s.net)));
  h += grp("Los últimos 7 días", "puntos netos") + '<div class="card">' + bars(s7.map(s => Math.max(0, s.net)), s7.map(s => s.tot), mx, d7.map(d => DI[dow(d)] + "<br>" + d.getDate()), TOMATO) + '<div class="sub">La raya gris marca el total de hábitos del día.</div></div>';
  const mon = monday(t), wks = []; for (let i = 7; i >= 0; i--) wks.push(addDays(mon, -7 * i));
  h += grp("Las últimas 8 semanas", "% cumplido") + '<div class="card">' + bars(wks.map(w => pctRange(w, addDays(w, 6) > t ? t : addDays(w, 6)) || 0), wks.map(() => 80), 100, wks.map(w => short(key(w))), AMBER, "%") + '<div class="sub">La raya gris marca el 80 %, el mínimo aceptable.</div></div>';
  counters().forEach(c => { const dd = []; for (let i = 13; i >= 0; i--) dd.push(addDays(t, -i)); const v = dd.map(d => Number((rec(d) || {})[c.k] || 0));
    h += grp(esc(c.name) + ": últimas 2 semanas", "objetivo " + c.target) + '<div class="card">' + bars(v, dd.map(() => c.target), Math.max(c.target * 1.5, Math.max(...v) + 1), dd.map(d => d.getDate()), c.color) + '</div>'; });
  h += grp("Cada hábito", "30 días · racha / récord") + '<div class="card">' + (habits().length ? habits().map(x => pr((x.extra ? "+ " : x.type === "PENALTY" ? "Sin " : "") + (x.type === "PENALTY" ? x.short.toLowerCase() : x.short), habitPct30(x), x.color, streak(x) + "/" + bestStreak(x))).join("") : empty("Sin hábitos.")) + '</div>';
  h += grp("Lo que dicen tus datos", "análisis automático") + insights().map(x => '<div class="card acc" style="--h:' + PURPLE + '">' + esc(x) + '</div>').join("");
  return h;
}
function statsSport() {
  if (!D.config.sports.length) return '<div class="card">' + empty("No has elegido deportes.") + '</div>';
  const t = today(), mon = monday(t), wks = []; for (let i = 7; i >= 0; i--) wks.push(addDays(mon, -7 * i));
  return D.config.sports.map(s => {
    const info = sportInfo(s.id); let h = '<h2 style="margin:10px 0 6px">' + info.name + '</h2>';
    if (s.id === "gym") {
      const ss = Object.keys(D.gym).filter(k => hasSets(D.gym[k])).sort(), month = ss.filter(k => k >= key(addDays(t, -29)));
      const gh = habits().find(x => x.sport === "gym");
      h += '<div class="stats3">' + bs(ss.length, "sesiones en total", TOMATO) + bs(month.length, "en los últimos 30 días", AMBER) + bs(gh ? streak(gh) : 0, "sesiones seguidas sin fallar", PURPLE) + '</div>';
      const goal = s.days.length, cnt = wks.map(w => ss.filter(k => k >= key(w) && k <= key(addDays(w, 6))).length);
      h += grp("Sesiones por semana", "objetivo: " + goal) + '<div class="card">' + bars(cnt, wks.map(() => goal), Math.max(goal + 1, Math.max(...cnt) + 1), wks.map(w => short(key(w))), TOMATO) + '</div>';
      h += grp("Reparto por bloque", "últimos 30 días") + '<div class="card">' + (month.length ? "" : empty("Aún no hay sesiones este mes.")) + D.blocks.map(b => { const n = month.filter(k => D.gym[k].day === b.id).length; return pr(b.name, month.length ? Math.round(n * 100 / month.length) : 0, TOMATO, n); }).join("") + '</div>';
      const last = ss.slice(-10);
      h += grp("Volumen por sesión", "kg × repeticiones") + '<div class="card">' + (last.length ? bars(last.map(k => volume(D.gym[k])), null, Math.max(1, Math.max(...last.map(k => volume(D.gym[k]))) * 1.15), last.map(k => short(k)), AMBER) : empty("Apunta tu primera sesión y aquí verás cuánto mueves.")) + '</div>';
      if (!D.blocks.some(b => b.id === statsBlock)) statsBlock = D.blocks[0].id;
      h += grp("Progresión de cargas", "peso de la mejor serie") + '<div class="chips" style="margin-bottom:8px">' + D.blocks.map(b => '<button class="chip' + (b.id === statsBlock ? " on" : "") + '" data-sblk="' + b.id + '">' + esc(b.name) + '</button>').join("") + '</div>' +
        (D.routine[statsBlock] || []).map(ex => { const ks = sessionsWith(ex.id), kg = ks.map(k => (topSet(D.gym[k].sets[ex.id]) || {}).kg ?? null), v = kg.filter(x => x != null);
          return '<div class="card"><b>' + esc(ex.name) + '</b>' + (!ks.length ? empty("Sin registros todavía.") : v.length < 2 ? empty("Una sesión: " + fmtNum(v[0]) + " kg. La línea sale con la segunda.") :
            '<div class="sub">De ' + fmtNum(v[0]) + ' a ' + fmtNum(v[v.length - 1]) + ' kg · mejor ' + fmtNum(Math.max(...v)) + ' kg</div>' + line([[kg, TOMATO]], Math.max(0, Math.min(...v) - 5), Math.max(...v) + 5, [short(ks[0]), short(ks[ks.length - 1])], 90)) + '</div>'; }).join("");
      h += grp("Historial de sesiones") + '<div class="card">' + (ss.length ? ss.slice().reverse().slice(0, 15).map(k => '<div class="hist"><span>' + DOW[dow(parseKey(k))].slice(0, 3) + ' ' + short(k) + '</span><b>' + esc(blockName(D.gym[k].day)) + '</b><span class="sub">' + Object.values(D.gym[k].sets).flat().filter(filled).length + ' series</span></div>').join("") : empty("Aquí quedará cada día que entrenes y qué bloque hiciste.")) + '</div>';
    } else {
      const all = cardioSessions(s.id), month = all.filter(k => k >= key(addDays(t, -29)));
      const best = all.map(k => pace(s.id, D[s.id][k])).filter(x => x != null).sort((a, b) => a - b)[0];
      h += '<div class="stats3">' + bs(all.length, "sesiones en total", info.color) + bs(fmtNum(Math.round(month.reduce((a, k) => a + (D[s.id][k].dist || 0), 0) * 10) / 10), info.unit + " en 30 días", AMBER) + bs(best != null ? fmtPace(best) : "–", "mejor ritmo (" + paceUnit(s.id) + ")", PURPLE) + '</div>';
      const v = wks.map(w => all.filter(k => k >= key(w) && k <= key(addDays(w, 6))).reduce((a, k) => a + (D[s.id][k].dist || 0), 0));
      h += grp("Distancia por semana", info.unit) + '<div class="card">' + bars(v, null, Math.max(1, Math.max(...v) * 1.2), wks.map(w => short(key(w))), info.color) + '</div>';
      const ks = all.slice(-20), ps = ks.map(k => pace(s.id, D[s.id][k])), pv = ps.filter(x => x != null);
      h += grp("Ritmo por sesión", paceUnit(s.id) + ", más bajo es mejor") + '<div class="card">' + (pv.length < 2 ? empty("La línea sale cuando tengas dos sesiones con distancia y tiempo.") : line([[ps, info.color]], Math.max(0, Math.min(...pv) - .5), Math.max(...pv) + .5, [short(ks[0]), short(ks[ks.length - 1])])) + '</div>';
    }
    return h;
  }).join("");
}
function statsDiary() {
  const t = today(), am = avgScale("animo"), dm = avgScale("descanso");
  let h = '<div class="stats3" style="grid-template-columns:1fr 1fr">' + bs(am ? fmt1(am) : "–", "ánimo medio (30 días)" + (am ? ", " + ANIMO[Math.round(am) - 1].toLowerCase() : ""), "#82c91e") +
    bs(dm ? fmt1(dm) : "–", "descanso medio (30 días)" + (dm ? ", " + DESCANSO[Math.round(dm) - 1].toLowerCase() : ""), PURPLE) + '</div>';
  const d30 = []; for (let i = 29; i >= 0; i--) d30.push(addDays(t, -i));
  const a = d30.map(d => (rec(d) || {}).animo || null), r = d30.map(d => (rec(d) || {}).descanso || null);
  h += grp("Ánimo y descanso, 30 días", "1 = peor · 5 = mejor") + '<div class="card">' + (a.filter(Boolean).length + r.filter(Boolean).length < 2 ? empty("Marca el ánimo y el descanso cada noche y aquí verás cómo evolucionan.") :
    line([[a, "#2f9e44"], [r, PURPLE]], 1, 5, [short(key(d30[0])), short(key(d30[15])), short(key(d30[29]))]) + '<div class="sub"><span style="color:#2f9e44">■</span> Ánimo &nbsp; <span style="color:' + PURPLE + '">■</span> Descanso</div>') + '</div>';
  const dist = (f, labels) => { const v = []; for (let i = 0; i < 30; i++) { const x = (rec(addDays(t, -i)) || {})[f]; if (x) v.push(x); }
    return v.length ? [5, 4, 3, 2, 1].map(i => { const n = v.filter(x => x === i).length; return pr(labels[i - 1], Math.round(n * 100 / v.length), MOOD_C[i - 1], n); }).join("") : empty("Sin datos todavía."); };
  h += grp("Cómo te has sentido", "días de los últimos 30") + '<div class="card">' + dist("animo", ANIMO) + '</div>';
  h += grp("Cómo has descansado", "días de los últimos 30") + '<div class="card">' + dist("descanso", DESCANSO) + '</div>';
  const notes = Object.keys(D.days).filter(k => D.days[k].nota).sort().reverse().slice(0, 10);
  h += grp("Tus últimas notas") + (notes.length ? notes.map(k => { const d = parseKey(k), v = D.days[k].animo;
    return '<div class="card acc" style="--h:' + (v ? MOOD_C[v - 1] : "var(--line)") + '"><div class="sub" style="font-weight:600">' + DOW[dow(d)] + ' ' + d.getDate() + ' ' + MON[d.getMonth() + 1] + '</div>' + esc(D.days[k].nota) + '</div>'; }).join("") : '<div class="card">' + empty("Todavía no has escrito ninguna nota.") + '</div>');
  return h;
}

// ---------- Ajustes ----------
function viewSettings() {
  const c = D.config, r = c.reminders, standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  return '<header class="top"><h1>Ajustes</h1><p class="lead">Todo funciona sin conexión. Tus datos están en este iPhone.</p></header><div class="wrap">' +
    (standalone ? '' : '<div class="card acc" style="--h:' + TOMATO + '"><b>Instálala en tu iPhone</b><p class="sub" style="margin:4px 0 0">En Safari, pulsa el botón Compartir (el cuadrado con la flecha) y elige «Añadir a pantalla de inicio». Así se abre como una app y funciona sin conexión.</p></div>') +
    grp("Mi configuración") + '<div class="card"><b style="font-size:18px">' + esc(c.name) + '</b><div class="sub">' + c.sports.length + ' deportes · ' + c.habits.length + ' hábitos</div><button class="btn" style="margin-top:8px" data-a="editcfg">Cambiar nombre, deportes, hábitos y avisos</button></div>' +
    grp("Avisos en tu calendario") + '<div class="card"><p class="sub" style="margin:0 0 8px">En iPhone, una app web no puede programar avisos sola. La solución: descarga un archivo de calendario con tus avisos y ábrelo; el iPhone te ofrece «Añadir todo». Si cambias la configuración, borra los eventos antiguos y vuelve a añadirlo.</p>' +
    '<div class="sw"><span>Aviso de cada evento</span><select id="lead" style="width:auto">' + [[0, "Al empezar"], [10, "10 min antes"], [30, "30 min antes"], [60, "1 hora antes"]].map(([v, l]) => '<option value="' + v + '"' + (r.calLeadMin === v ? " selected" : "") + '>' + l + '</option>').join("") + '</select></div>' +
    '<button class="btn w" data-a="ics">Descargar avisos para el calendario</button><p class="sub" style="margin:8px 0 0">Incluye: ' + icsSummary().join(", ") + '.</p></div>' +
    grp("Copia de seguridad") + '<div class="card"><p class="sub" style="margin:0 0 8px">Guarda una copia de vez en cuando (por ejemplo en iCloud Drive). El archivo es el mismo que el de la app de Android: puedes pasar tus datos de un móvil a otro.</p>' +
    '<div style="display:flex;gap:8px"><button class="btn o" style="flex:1" data-a="export">Exportar</button><button class="btn o" style="flex:1" data-a="import">Importar</button></div><input type="file" id="importFile" accept=".json,application/json,text/plain" hidden></div>' +
    '<p class="sub">Disciplina 2.0 para iPhone</p></div>';
}
function icsSummary() {
  const c = D.config, r = c.reminders, out = [];
  if (r.morningOn) out.push("buenos días a las " + r.morningTime);
  if (r.nightOn) out.push("revista a las " + r.nightTime);
  if (r.screensOn) out.push("pantallas fuera a las " + fmtT(toMin(r.bedTime) - 45));
  out.push("a la cama a las " + r.bedTime);
  if (r.weeklyOn) out.push("balance semanal");
  c.sports.forEach(s => out.push(sportInfo(s.id).name.toLowerCase()));
  habits().filter(h => !h.sport && h.time).forEach(h => out.push(h.short.toLowerCase()));
  return out;
}
function buildIcs() {
  const c = D.config, r = c.reminders, lead = r.calLeadMin, BY = ["", "MO", "TU", "WE", "TH", "FR", "SA", "SU"];
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Disciplina//ES", "CALSCALE:GREGORIAN", "X-WR-CALNAME:Disciplina"];
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const ev = (uid, title, time, dur, days, desc, alarmMin) => {
    if (!days.length) return;
    let d = today(); while (!days.includes(dow(d))) d = addDays(d, 1);
    const m = toMin(time), st = key(d).replace(/-/g, "") + "T" + pad(Math.floor(m / 60)) + pad(m % 60) + "00";
    lines.push("BEGIN:VEVENT", "UID:" + uid + "@disciplina", "DTSTAMP:" + stamp, "DTSTART:" + st, "DURATION:PT" + dur + "M",
      "RRULE:FREQ=WEEKLY;BYDAY=" + days.slice().sort().map(x => BY[x]).join(","), "SUMMARY:" + title.replace(/[,;]/g, " "), "DESCRIPTION:" + desc.replace(/[,;]/g, " ") + " (creado por Disciplina)",
      "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + title.replace(/[,;]/g, " "), "TRIGGER:-PT" + alarmMin + "M", "END:VALARM", "END:VEVENT");
  };
  if (r.morningOn) ev("manana", "En pie, " + c.name + ": plan del día", r.morningTime, 5, r.morningWeekdays ? [1, 2, 3, 4, 5] : ALL_DAYS, "Abre Disciplina y mira lo que toca hoy", 0);
  if (r.nightOn) ev("noche", "Revista nocturna", r.nightTime, 10, ALL_DAYS, "Marca lo que te falta en Disciplina", 0);
  if (r.screensOn) ev("pantallas", "Pantallas fuera", fmtT(toMin(r.bedTime) - 45), 5, ALL_DAYS, "Móvil a cargar fuera de la habitación", 0);
  ev("cama", "A la cama", r.bedTime, 10, ALL_DAYS, "Hora de dormir", lead);
  if (r.weeklyOn) ev("semana", "Balance de la semana", r.weeklyTime, 15, [r.weeklyDay], "Abre Progreso en Disciplina y prepara la semana", 0);
  c.sports.forEach(s => ev("dep-" + s.id, sportInfo(s.id).name, s.time, s.id === "gym" ? 90 : 60, s.days, "Entreno", lead));
  habits().filter(h => !h.sport && h.time).forEach(h => ev("hab-" + h.k, h.name, h.time, 15, h.days, h.sub || "Hábito", lead));
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
async function shareFile(name, type, text) {
  const file = new File([text], name, {type});
  if (navigator.canShare && navigator.canShare({files: [file]})) { try { await navigator.share({files: [file], title: name}); return; } catch (e) { if (e.name === "AbortError") return; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}

// ---------- Asistente de configuración ----------
function startSetup() { const c = D.config; setup = {step: 0, name: c ? c.name : "", sports: c ? JSON.parse(JSON.stringify(c.sports)) : [], habits: c ? JSON.parse(JSON.stringify(c.habits)) : [], rem: Object.assign(defaultReminders(), c ? c.reminders : {}), editing: !!c}; render(); }
const dayPicker = (attr, days, color) => '<div class="dp" style="--h:' + (color || TOMATO) + '">' + [1, 2, 3, 4, 5, 6, 7].map(d => '<button class="' + (days.includes(d) ? "on" : "") + '" ' + attr + ' data-day="' + d + '">' + DI[d] + '</button>').join("") + '</div>';
const sw = (label, on, attr) => '<label class="sw"><span>' + label + '</span><input type="checkbox" ' + attr + (on ? " checked" : "") + '></label>';
const tm = (label, val, attr) => '<label class="sw"><span>' + label + '</span><input type="time" value="' + val + '" ' + attr + '></label>';
function renderSetup() {
  if (!setup) startSetup();
  const s = setup, titles = ["¿Cómo te llamas?", "Tus deportes", "Tus hábitos", "Tus avisos"];
  let h = '<header class="top"><p class="lead">' + (s.editing ? "Mi configuración" : "Bienvenido a Disciplina") + '</p><h1>' + titles[s.step] + '</h1><div class="prog">' + titles.map((_, i) => '<i class="' + (i <= s.step ? "on" : "") + '"></i>').join("") + '</div></header><div class="wrap">';
  if (s.step === 0) h += '<p class="sub">La app te hablará en modo sargento: directa y sin excusas. Todo se guarda solo en este iPhone.</p><input id="sname" data-keep="1" value="' + esc(s.name) + '" placeholder="Tu nombre" maxlength="30">';
  if (s.step === 1) {
    h += '<p class="sub">Elige los que practicas, sus días y la hora. Puedes no elegir ninguno.</p>' + SPORTS.map(i => { const cur = s.sports.find(x => x.id === i.id);
      return '<div class="card acc" style="--h:' + i.color + '">' + sw('<b>' + i.name + '</b><br><span class="sub">' + ({gym: "Series, kilos y repeticiones por bloques", run: "Kilómetros, tiempo y ritmo", swim: "Metros, tiempo y ritmo por 100 m"})[i.id] + '</span>', !!cur, 'data-sp="' + i.id + '"') +
        (cur ? dayPicker('data-spday="' + i.id + '"', cur.days, i.color) + tm("Hora", cur.time, 'data-sptime="' + i.id + '"') : '') + '</div>'; }).join("");
  }
  if (s.step === 2) {
    h += '<p class="sub">Los fijos cuentan para tu puntuación. Los extras suman un punto. Los que restan, quitan uno si caes. Toca uno para editarlo.</p>' +
      (s.habits.length ? "" : '<p><b>Aún no tienes hábitos. Toca las sugerencias o crea los tuyos.</b></p>') +
      s.habits.map((x, i) => '<button class="card acc" style="--h:' + x.color + ';width:100%;text-align:left" data-hedit="' + i + '"><b>' + esc(x.name) + '</b><div class="sub">' + esc(habitSummary(x)) + '</div></button>').join("") +
      '<button class="btn w" data-a="hnew">Crear hábito propio</button>';
    const sg = suggestions(fmtT(toMin(s.rem.bedTime))).filter(x => !s.habits.some(y => y.k === x.k));
    if (sg.length) h += grp("Sugerencias", "toca para añadir") + '<div class="chips">' + sg.map(x => '<button class="chip" style="--h:' + x.color + '" data-sug="' + x.k + '">+ ' + esc(x.short) + '</button>').join("") + '</div>';
  }
  if (s.step === 3) {
    const r = s.rem;
    h += '<p class="sub">En iPhone los avisos van a tu calendario: al terminar, en Ajustes podrás descargarlos.</p>' +
      '<div class="card">' + sw("Buenos días: plan del día", r.morningOn, 'data-r="morningOn"') + (r.morningOn ? tm("Hora", r.morningTime, 'data-rt="morningTime"') + sw("Solo de lunes a viernes", r.morningWeekdays, 'data-r="morningWeekdays"') : '') + '</div>' +
      '<div class="card">' + sw("Revista nocturna", r.nightOn, 'data-r="nightOn"') + (r.nightOn ? tm("Hora", r.nightTime, 'data-rt="nightTime"') : '') + '</div>' +
      '<div class="card">' + tm("Hora de ir a la cama", r.bedTime, 'data-rt="bedTime"') + sw("Pantallas fuera, 45 min antes", r.screensOn, 'data-r="screensOn"') + '</div>' +
      '<div class="card">' + sw("Balance semanal", r.weeklyOn, 'data-r="weeklyOn"') + (r.weeklyOn ? '<div class="dp">' + [1, 2, 3, 4, 5, 6, 7].map(d => '<button class="' + (d === r.weeklyDay ? "on" : "") + '" data-wday="' + d + '">' + DI[d] + '</button>').join("") + '</div>' + tm("Hora", r.weeklyTime, 'data-rt="weeklyTime"') : '') + '</div>';
  }
  h += '<div class="foot">' + (s.step > 0 ? '<button class="btn o" data-a="sback">Atrás</button>' : s.editing ? '<button class="btn o" data-a="scancel">Cancelar</button>' : '') +
    '<button class="btn" data-a="snext">' + (s.step < 3 ? "Siguiente" : s.editing ? "Guardar" : "Empezar") + '</button></div></div>';
  const a = document.activeElement; if (a && a.id === "sname") return;
  $("app").innerHTML = h;
}
function habitSummary(x) {
  const type = x.type === "PENALTY" ? "Resta un punto si caes" : x.type === "COUNT" ? "Contador, objetivo " + x.target : x.extra ? "Extra, suma +1" : "Sí o no";
  return [type, x.days.length === 7 ? "todos los días" : x.days.slice().sort().map(d => DI[d]).join(" "), x.time ? "aviso " + x.time : ""].filter(Boolean).join(" · ");
}
function habitDialog(idx) {
  const x = idx == null ? H("", "", "", "", PALETTE[setup.habits.length % PALETTE.length]) : Object.assign({}, setup.habits[idx]);
  let kind = x.type === "COUNT" ? 1 : x.type === "PENALTY" ? 3 : x.extra ? 2 : 0, days = x.days.slice();
  const dlg = $("dlg");
  const draw = () => {
    dlg.innerHTML = '<h3 style="margin:0">' + (idx == null ? "Nuevo hábito" : "Editar hábito") + '</h3>' +
      '<label>Nombre</label><input id="hn" value="' + esc(x.name) + '" maxlength="50"><label>Nombre corto (gráficas)</label><input id="hs" value="' + esc(x.short) + '" maxlength="16">' +
      '<label>Detalle (opcional)</label><input id="hd" value="' + esc(x.sub) + '" maxlength="60"><label>Tipo</label><div class="kind">' + ["Sí o no", "Contador", "Extra +1", "Resta −1"].map((t, i) => '<button class="' + (kind === i ? "on" : "") + '" data-kind="' + i + '">' + t + '</button>').join("") + '</div>' +
      (kind === 1 ? '<label>Objetivo diario</label><input id="ht" inputmode="numeric" value="' + (x.target || 8) + '">' : '') +
      '<label>Días</label>' + dayPicker("data-hday", days) +
      ((kind === 0 || kind === 1) ? sw("Mostrar en «Plan de hoy»", x.plan, 'id="hp"') : '') + sw("Aviso a una hora", !!x.time, 'id="hton"') + (x.time ? tm("Hora", x.time, 'id="htm"') : '') +
      '<div style="display:flex;gap:8px;margin-top:14px">' + (idx != null ? '<button class="btn o red" data-h="del">Quitar</button>' : '') + '<span style="flex:1"></span><button class="btn o" data-h="cancel">Cancelar</button><button class="btn" data-h="ok">Guardar</button></div>';
  };
  const grab = () => { x.name = $("hn").value; x.short = $("hs").value; x.sub = $("hd").value; if ($("ht")) x.target = parseInt($("ht").value) || 1; if ($("hp")) x.plan = $("hp").checked; if ($("htm")) x.time = $("htm").value || x.time; };
  draw(); dlg.showModal();
  dlg.onclick = e => {
    const b = e.target.closest("button,input[type=checkbox]"); if (!b) return;
    if (b.dataset.kind) { grab(); kind = Number(b.dataset.kind); draw(); }
    else if (b.dataset.day) { grab(); const d = Number(b.dataset.day); days = days.includes(d) ? days.filter(z => z !== d) : days.concat(d); draw(); }
    else if (b.id === "hton") { grab(); x.time = b.checked ? "21:00" : null; draw(); }
    else if (b.dataset.h === "cancel") dlg.close();
    else if (b.dataset.h === "del") { setup.habits.splice(idx, 1); dlg.close(); render(); }
    else if (b.dataset.h === "ok") {
      grab(); if (!x.name.trim() || !days.length) { toast("Pon un nombre y al menos un día."); return; }
      const out = Object.assign(x, {k: x.k || newId("h"), name: x.name.trim(), short: (x.short.trim() || x.name.trim().slice(0, 16)), sub: x.sub.trim(),
        type: kind === 1 ? "COUNT" : kind === 3 ? "PENALTY" : "CHECK", extra: kind === 2, plan: !!x.plan && (kind === 0 || kind === 1), target: kind === 1 ? Math.max(1, Math.min(999, x.target || 1)) : 0, days});
      if (idx == null) setup.habits.push(out); else setup.habits[idx] = out;
      dlg.close(); render();
    }
  };
}

// ======================= Eventos =======================
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || b.closest("dialog")) return;
  const d = b.dataset, k = key(sel);
  if (d.tab) { tab = d.tab; window.scrollTo(0, 0); render(); return; }
  if (d.a === "prev") { sel = addDays(sel, -1); render(); return; }
  if (d.a === "next") { if (key(sel) !== key(today())) sel = addDays(sel, 1); render(); return; }
  if (d.a === "today") { sel = today(); render(); return; }
  // Hoy
  if (d.chk) { D.days[k] = Object.assign({}, D.days[k] || {}); if (D.days[k][d.chk] === true) delete D.days[k][d.chk]; else D.days[k][d.chk] = true; save(); render(); return; }
  if (d.cnt) { D.days[k] = Object.assign({}, D.days[k] || {}); D.days[k][d.cnt] = Math.max(0, Math.min(999, Number(D.days[k][d.cnt] || 0) + Number(d.d))); save(); render(); return; }
  if (d.neg) { D.days[k] = Object.assign({}, D.days[k] || {}); const v = d.v === "1"; if (D.days[k][d.neg] === v) delete D.days[k][d.neg]; else D.days[k][d.neg] = v; save(); render(); return; }
  if (d.sc) { D.days[k] = Object.assign({}, D.days[k] || {}); const v = Number(d.v); if (D.days[k][d.sc] === v) delete D.days[k][d.sc]; else D.days[k][d.sc] = v; save(); render(); return; }
  // Deporte
  if (d.sport) { sportSel = d.sport; render(); return; }
  if (d.blk) { D.gym[k] = Object.assign({day: d.blk, sets: {}, note: ""}, D.gym[k] || {}, {day: d.blk}); save(); render(); return; }
  if (d.a === "gymedit") { gymEdit = !gymEdit; render(); return; }
  const blk = blockFor(sel);
  if (d.a === "exadd") { const n = prompt("Nombre del ejercicio"); if (!n || !n.trim()) return; const s = parseInt(prompt("Series", "3")) || 3, t = prompt("Objetivo (repeticiones)", "10") || "10";
    D.routine[blk] = (D.routine[blk] || []).concat(E(newId("e"), n.trim(), Math.max(1, Math.min(10, s)), t)); save(); render(); return; }
  if (d.exedit) { const ex = (D.routine[blk] || []).find(x => x.id === d.exedit); if (!ex) return; const n = prompt("Nombre", ex.name); if (n == null) return;
    const s = parseInt(prompt("Series", ex.sets)) || ex.sets, t = prompt("Objetivo (repeticiones)", ex.target); Object.assign(ex, {name: n.trim() || ex.name, sets: Math.max(1, Math.min(10, s)), target: t == null ? ex.target : t}); save(); render(); return; }
  if (d.exdel) { const ex = (D.routine[blk] || []).find(x => x.id === d.exdel); if (ex && confirm("¿Quitar «" + ex.name + "»? Tus series apuntadas se conservan.")) { D.routine[blk] = D.routine[blk].filter(x => x.id !== d.exdel); save(); render(); } return; }
  if (d.a === "blkren") { const n = prompt("Nombre del bloque", blockName(blk)); if (n && n.trim()) { D.blocks.find(x => x.id === blk).name = n.trim(); save(); render(); } return; }
  if (d.a === "blknew") { const n = prompt("Nombre del nuevo bloque"); if (n && n.trim()) { const id = newId("b"); D.blocks.push({id, name: n.trim()}); D.routine[id] = []; D.gym[k] = Object.assign({sets: {}, note: ""}, D.gym[k] || {}, {day: id}); save(); render(); } return; }
  if (d.a === "blkdel") { if (confirm("¿Borrar el bloque «" + blockName(blk) + "»? Tus sesiones se conservan.")) { D.blocks = D.blocks.filter(x => x.id !== blk); if (D.gym[k]) D.gym[k].day = D.blocks[0].id; save(); render(); } return; }
  // Progreso
  if (d.st) { statsTab = Number(d.st); render(); return; }
  if (d.sblk) { statsBlock = d.sblk; render(); return; }
  // Ajustes
  if (d.a === "editcfg") { startSetup(); return; }
  if (d.a === "ics") { shareFile("disciplina-avisos.ics", "text/calendar", buildIcs()); return; }
  if (d.a === "export") { shareFile("disciplina-" + key(today()) + ".json", "application/json", JSON.stringify(D, null, 2)); return; }
  if (d.a === "import") { $("importFile").click(); return; }
  // Asistente
  if (setup) {
    const s = setup;
    if (d.a === "snext") { if (s.step === 0) s.name = ($("sname") || {}).value || s.name; if (s.step === 0 && !s.name.trim()) { toast("Escribe tu nombre."); return; }
      if (s.step < 3) { s.step++; window.scrollTo(0, 0); render(); } else { D.config = {name: s.name.trim(), sports: s.sports, habits: s.habits, reminders: s.rem}; setup = null; save(); tab = "hoy"; render(); toast(s.editing ? "Configuración guardada." : "En marcha. Mira Ajustes para los avisos del calendario."); } return; }
    if (d.a === "sback") { s.step--; render(); return; }
    if (d.a === "scancel") { setup = null; render(); return; }
    if (d.spday) { const sp = s.sports.find(x => x.id === d.spday), v = Number(d.day); sp.days = sp.days.includes(v) ? sp.days.filter(z => z !== v) : sp.days.concat(v).sort(); render(); return; }
    if (d.wday) { s.rem.weeklyDay = Number(d.wday); render(); return; }
    if (d.sug) { const x = suggestions(fmtT(toMin(s.rem.bedTime))).find(y => y.k === d.sug); if (x) s.habits.push(x); render(); return; }
    if (d.a === "hnew") { habitDialog(null); return; }
    if (d.hedit) { habitDialog(Number(d.hedit)); return; }
  }
});
document.addEventListener("change", e => {
  const t = e.target, d = t.dataset;
  if (t.id === "lead") { D.config.reminders.calLeadMin = Number(t.value); save(); return; }
  if (t.id === "importFile" && t.files[0]) {
    const f = t.files[0]; f.text().then(txt => { try { const o = JSON.parse(txt), n = normalize(o);
      if (!confirm("El archivo tiene " + Object.keys(n.days).length + " días y " + Object.keys(n.gym).length + " sesiones de gimnasio. Lo que hay ahora se reemplaza. ¿Seguir?")) return;
      if (!n.config) n.config = D.config; D = n; save(); render(); toast("Datos importados."); } catch (err) { toast("Ese archivo no es una copia válida."); } }); t.value = ""; return; }
  if (!setup) return;
  const s = setup;
  if (d.sp) { if (t.checked) s.sports.push({id: d.sp, days: [1, 3, 5], time: "18:00"}); else s.sports = s.sports.filter(x => x.id !== d.sp); s.sports.sort((a, b) => SPORTS.findIndex(z => z.id === a.id) - SPORTS.findIndex(z => z.id === b.id)); render(); return; }
  if (d.sptime) { s.sports.find(x => x.id === d.sptime).time = t.value || "18:00"; return; }
  if (d.r) { s.rem[d.r] = t.checked; render(); return; }
  if (d.rt) { s.rem[d.rt] = t.value || s.rem[d.rt]; return; }
});
const timers = {};
const later = (id, fn, ms = 400) => { clearTimeout(timers[id]); timers[id] = setTimeout(fn, ms); };
document.addEventListener("input", e => {
  const t = e.target, d = t.dataset, k = key(sel);
  if (t.id === "sname" && setup) { setup.name = t.value; return; }
  if (t.id === "nota") { D.days[k] = Object.assign({}, D.days[k] || {}); const v = t.value.slice(0, 4000); if (v.trim()) D.days[k].nota = v; else delete D.days[k].nota; later("n", save); return; }
  if (d.ex) {
    const g = D.gym[k] = Object.assign({day: blockFor(sel), sets: {}, note: ""}, D.gym[k] || {}); g.sets = Object.assign({}, g.sets);
    const arr = (g.sets[d.ex] || []).slice(); while (arr.length <= Number(d.i)) arr.push({kg: null, r: null});
    arr[Number(d.i)] = Object.assign({}, arr[Number(d.i)], {[d.f]: num(t.value)}); g.sets[d.ex] = arr;
    if (hasSets(g)) markDay(k, "gym"); later("g", save); return;
  }
  if (t.id === "gnote") { const g = D.gym[k] = Object.assign({day: blockFor(sel), sets: {}, note: ""}, D.gym[k] || {}); g.note = t.value.slice(0, 2000); later("g", save); return; }
  if (d.cardio || t.id === "cnote") {
    const sp = sportSel; D[sp] = D[sp] || {}; const c = D[sp][k] = Object.assign({dist: null, min: null, note: ""}, D[sp][k] || {});
    if (d.cardio) c[d.cardio] = num(t.value); else c.note = t.value.slice(0, 2000);
    if (c.dist != null || c.min != null) markDay(k, sp);
    const p = pace(sp, c); const el = $("pace"); if (el) el.textContent = p != null ? "Ritmo: " + fmtPace(p) + " " + paceUnit(sp) : "El ritmo sale solo con distancia y tiempo.";
    later("c", save);
  }
});
document.addEventListener("focusout", () => setTimeout(() => { if (!setup) render(); }, 150));
document.addEventListener("visibilitychange", () => { if (!document.hidden) { if (key(sel) > key(today())) sel = today(); render(); } });
setInterval(() => { const a = document.activeElement; if (!(a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA"))) render(); }, 60000);

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
render();
