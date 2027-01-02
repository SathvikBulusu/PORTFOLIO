/* Sketch 14, not part of the site yet. Sathvik tells their own story through the walk of a snow leopard:
   what they love, the work at Moneyview, its data up close, Mirror, how they build, and where to find them.
   s  = where the story is: words, ice and dots read from it.
   sL = where Musu is. It follows s at the pace a cat can really move. */
import * as THREE from "three";
import gsap from "gsap";
import Lenis from "lenis";
import { GROW, PHONE, loadLeopard, POSES, walkPose, strideOf, leapPose, stepMix, mixPose, ramp, clamp, lerp } from "./leopard.js";
import { makeLife } from "./life.js";
import { makeWorld, PLACE, GRID } from "./world.js";
import { makeGlass } from "./glass.js";
import { makeClimb, STEPS, heightOn, SKIES, WHEN2, SHOTS } from "./climb.js";
import "./views.js";
import { JOBS, AREAS, CRAFT } from "./jobs.js";
const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches, coarse = matchMedia("(pointer: coarse)").matches; history.scrollRestoration = "manual";
const $ = q => document.querySelector(q), TOTAL = 31; let small = innerWidth < 760 && innerHeight >= 480;
/* How far you scroll for each part of the story: the projects get more room, the rest moves on */
const ROOM = [[0, 0], [1.25, 1.25], [3.3, 4.3], [6.15, 7.2], [11.55, 14.7], [14.3, 17.7], [20.7, 24.4], [23.3, 26.4], [27.8, 31.0], [29.9, 32.3], [31, 33.2]], SCREENS = 33.2, bend = (x, i, j) => { let k = 0; while (k < ROOM.length - 2 && x > ROOM[k + 1][i]) k++; const a = ROOM[k], b = ROOM[k + 1]; return lerp(a[j], b[j], clamp((x - a[i]) / (b[i] - a[i]))); };
$("#walk").style.height = `${(SCREENS + 1) * 100}vh`;
const lenis = new Lenis({ lerp: quiet ? 1 : 0.105, smoothWheel: !quiet });
const toPx = s => bend(s, 0, 1) / SCREENS * (document.documentElement.scrollHeight - innerHeight);
const FEAT = [["Bring what people said.", "Start with the spreadsheet you already have, open answers and all."], ["It reads every answer.", "Each one is sorted by what the person meant, using your own list of topics."], ["It says when it isn’t sure.", "Clear answers go through. Doubtful ones wait for a person to decide."], ["It learns from you.", "Correct an answer once and the next run starts out knowing it."], ["Then the pattern shows.", "See the themes, how they move over time and where one group differs from another. Send it to anyone with a link that expires."]];
const WHEEL = [6.15, 11.55], MIR = [13.35, 14.3, 15.45, 20.75], LEAPS = [21.45, 22.75], one = (WHEEL[1] - WHEEL[0]) / JOBS.length, CR = [23.3, 27.8], cr1 = (CR[1] - CR[0]) / 4;

/* ── Still moments and the walks between them ── */
/* which way the ring of mountains faces at the start, by the lake and at night */
const TURN = [5.235, 2.094, 5.235];
const PATH = [[0, 0], [3.05, 0], [5.15, 11.9], [11.75, 11.9], [13.45, 21.3], [21.45, 21.3], [22.75, 30], [28.05, 41], [29.55, 48], [99, 48]];
const ACT = [[0, "sit"], [2.7, "sit"], [3.15, "walk"], [5.0, "walk"], [5.7, "lie"], [11.3, "lie"], [11.85, "walk"], [13.35, "walk"], [13.8, "drink"], [21.0, "drink"], [21.4, "stand"], [21.45, "stand"], [22.75, "walk"], [29.4, "walk"], [30.0, "wrap"], [99, "wrap"]];
/* s, angle around, height, distance, look-at x, look-at y, how far right, head turn, head nod */
const CAM = [[0, -54, 1.2, 5.2, 0.05, 0.96, 0.22, 0.3, 0.02], [0.8, -52, 1.2, 5.0, 0.05, 0.96, 0.22, 0.35, 0.02], [1.7, -40, 1.1, 2.2, 0.50, 1.25, 0.225, 0.62, 0], [2.85, -31, 0.9, 1.95, 0.52, 1.26, 0.225, 0.62, 0],
  [3.45, -84, 1.2, 6.4, 0.0, 1.10, 0.13, 0.05, 0], [4.35, -96, 1.0, 8.6, 0.0, 1.55, 0.10, 0.05, 0], [5.3, -56, 3.6, 4.4, 0.0, 0.62, 0.215, 0.42, 0.02], [11.2, -36, 2.9, 3.8, 0.0, 0.60, 0.215, 0.55, 0],
  /* the wordless close-up in the forest */ [12.15, -58, 0.6, 1.72, 0.74, 1.13, 0.10, 0.10, 0], [12.85, -34, 0.3, 1.60, 0.76, 1.13, 0.12, 0.06, 0], [13.5, -80, 5.0, 5.8, -0.2, 0.72, 0.235, 0, 0], [14.1, -72, 6.6, 4.8, 0.11, 0.56, 0.21, 0, 0], [17.5, -56, 5.6, 4.3, 0.165, 0.52, 0.21, 0, 0], [20.9, -78, 5.6, 4.8, 0.055, 0.60, 0.21, 0, 0],
  [21.6, -88, 0.9, 7.6, 0.0, 1.20, 0.16, 0, 0], [22.6, -82, 0.9, 7.6, -0.11, 1.20, 0.16, 0, 0],
  /* one shot for each step of how I build: the stare, the stalk, the low front, the open plain */ [23.5, -48, 0.8, 2.75, 0.42, 1.08, 0.235, 0.22, 0], [24.3, -44, 0.8, 2.6, 0.42, 1.08, 0.235, 0.22, 0], [24.9, -84, 1.6, 4.7, -0.15, 0.80, 0.245, 0.04, 0], [25.5, -80, 1.6, 4.6, -0.15, 0.80, 0.245, 0.04, 0], [26.1, -38, 0.4, 3.9, 0.05, 0.88, 0.225, 0.20, 0], [26.7, -36, 0.4, 3.8, 0.05, 0.88, 0.225, 0.20, 0], [27.3, -76, 1.2, 5.9, -0.1, 1.05, 0.235, 0.08, 0], [28.0, -78, 1.2, 6.2, -0.1, 1.10, 0.23, 0.08, 0],
  [28.9, -94, 0.8, 9.4, 0.0, 1.75, 0.06, 0.02, 0.02], [29.5, -72, 0.7, 6.0, 0.0, 1.25, 0.18, 0.2, 0.03], [30.3, -40, 0.55, 3.9, 0.05, 1.04, 0.215, 0.5, -0.03], [99, -36, 0.5, 3.6, 0.1, 1.08, 0.215, 0.5, -0.04]];
const C = h => new THREE.Color(h), K3 = (r, g, b) => new THREE.Color(r, g, b);
const MOOD = {
  /* The colours come from Sathvik's own photos: deep blacks, teal shadows, one warm strip of sky under dark cloud */
  dawn: { a: C("#2B4654"), b: C("#D9A179"), glow: K3(0.62, 0.30, 0.10), fog: C("#6C828B"), key: K3(1.48, 1.02, 0.68), sky: K3(0.28, 0.36, 0.45), dir: [0.86, 0.36, -0.05], f: [9, 74], cloud: 0.95, dot: "#FFF1DD" },
  jungle: { a: C("#18302E"), b: C("#5F8270"), glow: K3(0.20, 0.26, 0.10), fog: C("#30493F"), key: K3(1.42, 1.22, 0.78), sky: K3(0.17, 0.23, 0.225), dir: [0.66, 0.78, 0.10], f: [5, 24], cloud: 0, dot: "#F0E9C6" },
  lake: { a: C("#23424C"), b: C("#E2A267"), glow: K3(0.66, 0.30, 0.07), fog: C("#85786A"), key: K3(1.50, 0.92, 0.50), sky: K3(0.25, 0.32, 0.37), dir: [0.84, 0.34, -0.12], f: [9, 40], cloud: 0.9, dot: "#FBE8CB" },
  plain: { a: C("#1C2C3A"), b: C("#CC8350"), glow: K3(0.74, 0.27, 0.06), fog: C("#6A5650"), key: K3(1.60, 0.88, 0.46), sky: K3(0.22, 0.265, 0.345), dir: [0.86, 0.30, 0.02], f: [7, 34], cloud: 1, dot: "#FFD9A6" },
  night: { a: C("#080D18"), b: C("#2F4160"), glow: K3(0.05, 0.08, 0.14), fog: C("#22304A"), key: K3(0.60, 0.76, 1.10), sky: K3(0.15, 0.19, 0.31), dir: [0.55, 0.70, -0.30], f: [7, 48], cloud: 0.25, dot: "#E9EEF8" },
};
const BARS = [[3.35, 4.7], [11.85, 13.25], [20.95, 23.0], [28.15, 29.6]], SOFT = [[11.95, 12.15, 12.95, 13.2]];
const WHEN = [[0, "dawn"], [3.5, "dawn"], [4.6, "jungle"], [11.8, "jungle"], [12.9, "lake"], [21.7, "lake"], [23.0, "plain"], [28.0, "plain"], [29.3, "night"], [99, "night"]];
const inkAt = () => 1; /* every scene is lit for pale words */
const seg = (T, s) => { let i = 0; while (i < T.length - 2 && s > T[i + 1][0]) i++; return [T[i], T[i + 1], clamp((s - T[i][0]) / (T[i + 1][0] - T[i][0]))]; };

/* Phones: how far down the screen the top of Musu is (0 the top, 1 the bottom) in the scene's own framing, in the story and in the climb.
   It is the same on every phone. When the words reach lower than this, the camera makes room (see clear). Measure again when CAM or SHOTS change. */
const HEAD = [[0, 0.513], [0.8, 0.508], [2.4, 0.56], [2.85, 0.555], [3.25, 0.69], [4.85, 0.68], [5.3, 0.57], [6, 0.655], [11.2, 0.635], [11.5, 0.61], [13.5, 0.645], [15, 0.625], [17.5, 0.594], [20.7, 0.64], [21.1, 0.67], [23.3, 0.63], [23.5, 0.548], [24.3, 0.53], [26.7, 0.508], [27.3, 0.61], [29.95, 0.63], [30.3, 0.573], [99, 0.573]];
const HEAD2 = [[0, 0.655], [2.85, 0.67], [3.25, 0.73], [5.3, 0.72], [6, 0.64], [11.5, 0.645], [13.5, 0.73], [14.1, 0.647], [20.7, 0.645], [21.1, 0.73], [23.3, 0.71], [23.5, 0.60], [24.3, 0.58], [27.8, 0.59], [29.95, 0.68], [30.3, 0.655], [99, 0.655]];

/* ── Words ── */
const el = (tag, cls, text, into) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; into.append(e); return e; };
const say = (n, c) => n.toLocaleString("en"), full = c => c[3] || c[0].toLocaleString("en") + c[1];
const jobsEl = $("#jobs"), titles = AREAS.map(n => el("h3", "", n, jobsEl)), bodies = JOBS.map(j => {
  const b = el("div", "in", "", jobsEl);
  if (j.vs) { const v = el("div", "vs", "", b), top = j.vs[0][2]; b.lines = j.vs.map(([n, what, sec]) => { const d = el("div", "", "", v); el("b", "", n, d); el("span", "", what, d); const i = el("i", "", "", d); i.style.width = `${sec / top * 100}%`; return i; }); }
  else if (j.count) { const v = el("div", "num", "", b); b.num = el("b", "", full(j.count), v); el("span", "", j.count[2], v); }
  else el("p", "won", j.say, b);
  el("p", "", j.text, b); const a = el("a", "go", "See this in detail", b); a.href = `./work.html#${j.id}`; a.setAttribute("aria-label", `See ${AREAS[j.area]} in detail: ${j.id}`); a.addEventListener("click", () => history.replaceState(null, "", `#${j.id}`)); return b; });
const craftEl = $("#craft"), craftH = $("#craft h2"), steps = CRAFT.map(c => el("h3", "", c.title, craftEl)), subEl = $("#sub"); CRAFT.forEach((c, i) => { const p = el("p", "", c.text, subEl); p.style.opacity = 0; });
const subs = [...subEl.children];
document.querySelector(".say>.go").addEventListener("click", () => history.replaceState(null, "", "#work"));
/* The name of an area stays while its pieces of data change underneath */
const area = v => clamp(v) + clamp(v - 2);
const mirEl = $("#mirror"), wEl = $("#mirror .w"), intro = $("#mirror .intro"), wip = $("#mirror .wip"), go = $("#mirror .go"), GX = [0.15, 0.45, 0.70, 0.91], feats = FEAT.map(([h, p]) => { const e = el("div", "f", "", mirEl); el("h3", "", h, e); el("p", "", p, e); return e; }), tags = ["Price", "Speed", "Trust", "Support", "Not sure yet"].map(x => { const e = el("i", "", x, mirEl); e.setAttribute("aria-hidden", "true"); return e; });
/* The paragraph of things Sathvik loves: every word lights up as you reach it, icons sit in the sentence */
const SVG = {
  film: '<g class="reel"><circle cx="12" cy="12" r="9.2"/><circle class="full" cx="12" cy="6.7" r="1.9"/><circle class="full" cx="17.1" cy="10.4" r="1.9"/><circle class="full" cx="15.1" cy="16.3" r="1.9"/><circle class="full" cx="8.9" cy="16.3" r="1.9"/><circle class="full" cx="6.9" cy="10.4" r="1.9"/><circle class="full" cx="12" cy="12" r="1"/></g>',
  pad: '<path d="M7.4 6.6h9.2c3 0 4.9 2.3 5.3 6.6.3 3.2-.4 5.3-2.2 5.3-1.900 0-2.500-2.700-4.300-2.700H8.600c-1.800 0-2.400 2.700-4.300 2.700-1.800 0-2.500-2.100-2.200-5.300.4-4.300 2.300-6.600 5.300-6.600Z"/><path d="M8 9.200v4M6 11.200h4"/><circle class="full press" cx="14.900" cy="12.500" r="1.250"/><circle class="full press" cx="17.500" cy="10" r="1.250"/>',
  song: '<path class="full" d="M9.2 17.6a3 2.500 0 1 1-1.500-2.170V6.200l11.500-2.700v11.900a3 2.500 0 1 1-1.500-2.170V8L9.200 10Z"/><g stroke-width="1.6"><path class="bar" d="M1.200 9.500v4"/><path class="bar" d="M22.800 7v5"/></g>',
  box: '<path class="lid" d="M3.600 7.400 12 3.200l8.400 4.200L12 11.600Z"/><path d="M3.600 11.200v5.600L12 21l8.400-4.200v-5.600M12 15.400V21"/>',
};
const loveP = $("#love p"), lights = [], icons = []; { const parts = loveP.textContent.trim().split(/\s+/); loveP.textContent = ""; parts.forEach((w, i) => { if (w[0] === "{") { const nowrap = document.createElement("span"); nowrap.style.whiteSpace = "nowrap"; const e = el("span", "ic", "", nowrap); e.setAttribute("aria-hidden", "true"); e.innerHTML = `<svg viewBox="0 0 24 24">${SVG[w.slice(1, -1)]}</svg>`; icons.push({ e, i }); const n = el("s", "", parts[i + 1], nowrap); lights.push([n, i]); loveP.append(nowrap, " "); } else if (i && parts[i - 1][0] === "{") return; else { lights.push([el("s", "", w, loveP), i]); loveP.append(" "); } }); loveP.dataset.n = parts.length; }
const LOVE = [1.5, 2.45];
const says = [...document.querySelectorAll(".say")].map(e => ({ el: e, kids: [...e.children], r: e.dataset.at.split(" ").map(Number) }));
const put = (e, o, x, y, extra = "") => { if (e._o !== o) { e.style.opacity = o; if (e._o === undefined || (e._o > 0.004) !== (o > 0.004)) e.style.visibility = o > 0.004 ? "inherit" : "hidden"; e._o = o; } if (o > 0.004) e.style.transform = `translate3d(${x}px,${y}px,0)${extra}`; };
const show = (e, o) => { if (e._o === o) return; e._o = o; e.style.opacity = o; e.style.visibility = o > 0.004 ? "inherit" : "hidden"; };
const rest = v => { const b = Math.floor(v), f = v - b; return b + ramp(f, 0.30, 0.70); };
let W = 1, H = 1, edge = 28, shape = {}, mir = {}, job = {}, cra = {}, panes = [], fn = (MIR[3] - MIR[2]) / 5;
let pad0 = 30; const pane = { x: 0, y: 0, w: 10, h: 10, o: 0 };
/* Where the words are, so the light can make room for them */
function air0(s) {
  let i = 0; while (i < panes.length - 1 && s > panes[i + 1].a - 0.02) i++; const p = panes[i], n = panes[i + 1], prev = panes[i - 1]; let o = ramp(s, p.a - 0.16, p.a + 0.22), k = 0; const near = n && n.a - p.b < 0.55 && !n.flip;
  if (prev && p.a - prev.b < 0.55 && !p.flip) o = 1;
  if (near) k = ramp(s, p.b - 0.12, n.a + 0.12); else o *= 1 - ramp(s, p.b - 0.14, p.b + 0.20);
  const t = k > 0 ? n : p; for (const c of "xywh") pane[c] = lerp(p[c], t[c], k); pane.o = o;
}
function reel(box, heads, parts, [a0, a1], job, at, s) {
  const n0 = parts.length, p = (s - a0) / (a1 - a0) * n0, wo = ramp(s, a0 - 0.02, a0 + 0.2) * (1 - ramp(s, a1 - 0.16, a1)); show(box, wo); if (!(wo > 0)) return; const turn = clamp(rest(clamp(p, 0, n0) - 0.5), 0, n0 - 1);
  heads.forEach((e, i) => { const off = i - at(turn), a = Math.abs(off), n = Math.max(0, 1 - a), below = Math.max(0, off), k = Math.min(1, below), y = off >= 0 ? lerp(job.ty, job.by, k) + Math.max(0, off - 1) * job.step : job.ty + off * 90, bow = Math.sin(k * Math.PI) * -job.x * 0.55, sc = lerp(job.k, 1, off >= 0 ? 1 - k : 1); put(e, off >= 0 ? (off > 2.4 ? 0 : lerp(Math.max(0, 0.9 - Math.max(0, off - 1) * 1.1), 1, n)) : ramp(n, 0.45, 1), job.x + bow, y, ` translateY(-50%) rotate(${Math.sin(k * Math.PI) * 5}deg) scale(${sc})`); });
  parts.forEach((b, i) => { const off = i - turn, n = Math.max(0, 1 - Math.abs(off)), v = ramp(n, 0.55, 1), k = clamp(p - i); put(b, v, job.x, job.y + off * 26); if (v < 0.004) return;
    [...b.children].forEach((c, m) => { const q = ramp(n, 0.55 + m * 0.10, 0.80 + m * 0.10); c.style.opacity = q; c.style.transform = `translate3d(0,${(1 - q) * 16 * Math.sign(off || 1)}px,0)`; });
    if (b.lines) b.lines.forEach((l, m) => { l.style.transform = `scaleX(${ramp(k, 0.10 + m * 0.26, 0.40 + m * 0.10)})`; });
    if (b.num) { const c = JOBS[i].count, x = Math.round(c[0] * ramp(k, 0.05, 0.38) / 100) * 100, y = k > 0.38 ? full(c) : say(x, c); if (b.num._y !== y) b.num.textContent = b.num._y = y; } });
}
/* How I build: four words stand one under the other, the one we are at is lit, and its line is spoken as a subtitle */
function craft(s) {
  const wo = ramp(s, CR[0] - 0.1, CR[0] + 0.15) * (1 - ramp(s, CR[1] - 0.16, CR[1])), p = (s - CR[0]) / cr1; show(craftEl, wo); if (wo > 0.004) { craftH.style.transform = `translate3d(0,${(1 - ramp(s, CR[0] - 0.1, CR[0] + 0.25)) * 26}px,0)`; steps.forEach((e, i) => { const came = ramp(p, i - 0.12, i + 0.16), on = came * (1 - ramp(p, i + 0.90, i + 1.10)) + (i === 3 ? came * ramp(p, 3.9, 4.1) : 0); put(e, came * lerp(0.58, 1, Math.min(on, 1)), cra.x, cra.y + cra.step * i + (1 - came) * 30, ` scale(${lerp(0.62, 1, Math.min(on, 1))})`); }); }
  subs.forEach((e, i) => show(e, wo * ramp(p, i + 0.02, i + 0.14) * (1 - ramp(p, i + 0.84, i + 0.96)) * (1 - film.hush)));
}
function words(s) {
  says.forEach(({ el, kids, r: [a, b], x, y }, n) => { const first = n === 0, out = ramp(s, b - 0.2, b), on = first ? 1 : ramp(s, a - 0.04, a + 0.05); show(el, on * (1 - out) * (first && !greeted ? ramp(S.form, 0.72, 1) : 1)); if (el._o > 0.004) kids.forEach((k, i) => { const l = k.dataset.late, v = first ? 1 : l ? ramp(s, +l, +l + 0.25) : ramp(s, a + 0.02 + i * 0.09, a + 0.30 + i * 0.09); k.style.opacity = v; k.style.transform = `translate3d(0,${(1 - v) * 34 - out * (30 + i * 12)}px,0)`; }); if (first) el.style.transform = `translate3d(0,${y}px,0)`; });
  /* Projects, and later how Sathvik builds: the next name waits under the words, then climbs along a curve into place */
  reel(jobsEl, titles, bodies, WHEEL, job, area, s); craft(s);
  /* Mirror: the ice becomes a mirror, the word meets its own reflection, then it all makes room for how it works */
  const m = ramp(s, MIR[0] + 0.1, MIR[1]), mo = 1 - ramp(s, MIR[3] - 0.12, MIR[3] + 0.08), up = ramp(s, 15.15, 15.65); show(mirEl, ramp(s, MIR[0] + 0.1, MIR[0] + 0.4) * mo);
  if (mirEl._o > 0.004) { wEl.style.opacity = m;
    wEl.style.transform = `translate3d(${mir.x - (1 - m) * pad0 * 0.8}px,${lerp(mir.base, mir.up, up) - mir.fs * 0.80}px,0) scale(${lerp(1, mir.k, up)})`; const i1 = ramp(s, 14.25, 14.55), i2 = ramp(s, 15.05, 15.25); put(intro, i1 * (1 - i2), mir.x, mir.iy + (1 - i1) * 24 - i2 * 24); { /* under the reflection, then beside the smaller name */ const b = ramp(s, 15.5, 15.75); b ? put(wip, b, mir.x + mir.ww * mir.k + 14, mir.up - mir.wh * 0.82) : put(wip, i1 * (1 - i2), mir.x, mir.iy - mir.wh - 10 + (1 - i1) * 20 - i2 * 20); } put(go, ramp(s, 14.4, 14.7), mir.x, lerp(mir.go[0], mir.go[1], ramp(s, 15.1, 15.6)));
    feats.forEach((e, i) => { const a = MIR[2] + fn * i + (i ? 0.02 : 0.1), b = i < 4 ? MIR[2] + fn * (i + 1) - 0.02 : 99, v = ramp(s, a, a + 0.18), q = ramp(s, b - 0.16, b); put(e, v * (1 - q), mir.x, mir.fy + (1 - v) * 26 - q * 26); });
    const tg = ramp(s, MIR[2] + fn + 0.15, MIR[2] + fn + 0.35) * (1 - ramp(s, MIR[2] + fn * 4 - 0.18, MIR[2] + fn * 4)), t5 = ramp(s, MIR[2] + fn * 2 + 0.1, MIR[2] + fn * 2 + 0.3) * (1 - ramp(s, MIR[2] + fn * 3 - 0.18, MIR[2] + fn * 3)); tags.forEach((e, i) => put(e, i < 4 ? tg : t5, mir.x + mir.w * (i < 4 ? GX[i] : 0.5), i < 4 ? mir.y + mir.h + 4 : mir.y - (small ? 22 : 30), " translateX(-50%)"));
  }
  if (s > 1 && s < 3.6) { const n = +loveP.dataset.n, h = clamp((s - LOVE[0]) / (LOVE[1] - LOVE[0])) * (n + 5); lights.forEach(([e, i]) => { const v = Math.round((0.2 + 0.8 * ramp(h, i, i + 4)) * 100) / 100; if (e._v !== v) { e._v = v; e.style.opacity = v; } }); icons.forEach(q => { const on = h > q.i + 1.5; if (q.on !== on) { q.on = on; q.t = on ? performance.now() : 0; q.e.classList.toggle("on", on); } }); }
}

/* ── Stage ── */
const cv = $("#gl"), R = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: "high-performance", alpha: false }); R.autoClear = false;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(27, 1, 0.1, 160), flip = new THREE.PerspectiveCamera(), over = new THREE.Scene(), flat = new THREE.OrthographicCamera(0, 1, 0, 1, -1, 1);
flip.matrixAutoUpdate = flip.matrixWorldAutoUpdate = false;
/* On a slow connection the first words do not wait for the leopard: they are on the page within moments, and stay there while Musu forms beside them */
const openWith = () => { small = innerWidth < 760 && innerHeight >= 480; const c = document.createElement("canvas").getContext("2d"); c.font = "700 100px Newsreader"; const w = cv.clientWidth, h = cv.clientHeight, ww = c.measureText("I’m Sathvik.").width / 100, z = small ? (w - 44) / ww : Math.min(w * 0.40 / ww, h * 0.24), y = small ? Math.max(h * 0.115, 82) : h * 0.44 - z; $("#hello .big").style.fontSize = `${z}px`; return { ww, z, y }; };
let greeted = false, here = false; if (!location.hash && performance.getEntriesByType("navigation")[0]?.type !== "back_forward") setTimeout(async () => { await document.fonts.load("700 200px Newsreader"); if (here) return; greeted = true; const q = says[0]; const place = () => here ? removeEventListener("resize", place) : put(q.el, 1, 0, openWith().y); addEventListener("resize", place); place(); q.kids.forEach(k => { k.style.opacity = 1; }); q.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: "ease-out" }); }, 500);
const L = await loadLeopard({ hairs: small || (coarse && Math.min(innerWidth, innerHeight) < 500) ? PHONE : 1 }); here = true; scene.add(L.group);
{ const h = L.home.array; for (let i = 0; i < h.length; i += 3) { const a = Math.random() * 6.28, r = 0.6 + Math.random() * 2.6; h[i] = Math.cos(a) * r; h[i + 1] = 0.1 + Math.random() * 2.2; h[i + 2] = Math.sin(a) * r * 0.8; } }
const A = makeWorld(scene, L.uni, small), O = makeClimb(scene, A.W, small), sh = new THREE.WebGLRenderTarget(512, 512), rt = new THREE.WebGLRenderTarget(4, 4, { samples: 2, type: THREE.HalfFloatType }); A.W.shadow.value = sh.texture; A.W.mirror.value = rt.texture; const G = makeGlass(R), life = makeLife();
const shade = new THREE.Mesh(L.skin.geometry, new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthTest: false, uniforms: { bones: L.uni.bones, keyDir: L.uni.keyDir, D: A.W.D }, vertexShader: L.skin.material.vertexShader.replace(/varying[^;]*;/g, "").replace(/attribute vec4 ma;/, "uniform vec3 keyDir;uniform float D;").replace(/void main\(\)\{[\s\S]*$/, "void main(){vec4 w=modelMatrix*(skin()*vec4(position/13500.,1.));vec3 k=normalize(keyDir*vec3(1.,1.6,1.));vec2 p=w.xz-k.xz/k.y*w.y;gl_Position=vec4((p.x-D+.5)/2.5,p.y/2.,0.,1.);}"), fragmentShader: "void main(){gl_FragColor=vec4(1.);}" })), shadeScene = new THREE.Scene(); shade.frustumCulled = false; shadeScene.add(shade);

/* ── Dots: one crowd of light that plays every part ── */
const N = small ? 2400 : 4400, dotG = new THREE.BufferGeometry(), dp = new Float32Array(N * 3), da = new Float32Array(N * 2), rn = Array.from({ length: N }, () => [Math.random(), Math.random(), Math.random(), Math.random()]), ortho = flat;
dotG.setAttribute("position", new THREE.BufferAttribute(dp, 3).setUsage(THREE.DynamicDrawUsage)); dotG.setAttribute("a", new THREE.BufferAttribute(da, 2).setUsage(THREE.DynamicDrawUsage));
const dotM = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { col: { value: new THREE.Color() }, dpr: { value: 1 }, glow: { value: 0 } }, vertexShader: "attribute vec2 a;uniform float dpr,glow;varying float o,z;void main(){o=a.y;gl_Position=o<.004?vec4(9.,9.,9.,1.):projectionMatrix*vec4(position.xy,0.,1.);z=a.x*dpr*2.+1.;gl_PointSize=z*(1.+glow*2.2);}", fragmentShader: "uniform vec3 col;uniform float glow;varying float o,z;void main(){float d=length(gl_PointCoord-.5)*(1.+glow*2.2);float c=1.-smoothstep(.38,.5,d);c+=glow*.30*exp(-d*d*5.)*(1.-smoothstep(1.2,1.6,d));gl_FragColor=vec4(col,o*min(c,1.));\n#include <colorspace_fragment>\n}" });
const dots = new THREE.Points(dotG, dotM); dots.frustumCulled = false; over.add(dots);
/* Turn anything drawn on a canvas into evenly spaced dots */
function sample(w, h, paint, keep = 1) {
  const o = document.createElement("canvas"); o.width = Math.ceil(w); o.height = Math.ceil(h); const c = o.getContext("2d", { willReadFrequently: true }); paint(c); const d = c.getImageData(0, 0, o.width, o.height).data, take = g => { const p = []; for (let y = g / 2, r = 0; y < o.height; y += g * 0.866, r++) for (let x = r % 2 ? g / 2 : 0; x < o.width; x += g) if (d[(Math.floor(y) * o.width + Math.floor(x)) * 4 + 3] > 120) p.push([x, y]); return p; };
  let g = 2, p = take(g); while (p.length > N * keep) { g *= 1.04; p = take(g); } let q = 3; for (let i = p.length - 1; i > 0; i--) { q = (q * 16807) % 2147483647; const j = q % (i + 1); [p[i], p[j]] = [p[j], p[i]]; } return { p, r: g * 0.40 };
}
let hold = null;
function build(e) {
  if (e && coarse && cv.clientWidth === W && Math.abs(cv.clientHeight - H) < 130) return; /* a phone's address bar sliding away is not a new screen */
  W = cv.clientWidth; H = cv.clientHeight; small = W < 760 && H >= 480; const dpr = Math.min(devicePixelRatio || 1, small ? 1.7 : 1.6); R.setPixelRatio(dpr); R.setSize(W, H, false); G.size(Math.floor(W * dpr), Math.floor(H * dpr), W, H); rt.setSize(Math.round(W * dpr * 0.5), Math.round(H * dpr * 0.5)); cam.aspect = W / H; G.U.tall.value = small ? 1 : 0; ortho.right = W; ortho.top = 0; ortho.bottom = H; ortho.updateProjectionMatrix(); dotM.uniforms.dpr.value = dpr; O.U.px.value = H * dpr / Math.tan(cam.fov * Math.PI / 360) / 2;
  const root = getComputedStyle(document.documentElement), probe = document.createElement("canvas").getContext("2d"); { const q = el("div", "", "", document.body); q.style.cssText = "position:absolute;width:var(--edge);height:var(--pad)"; edge = q.offsetWidth; hold = q.offsetHeight; q.remove(); } const pad = pad0 = 0, IW = small ? W - edge * 2 : clamp(W * 0.325, H < 480 ? 290 : 360, 600), WIDE = small ? IW : clamp(W * 0.35, H < 480 ? 300 : 400, 680), PW = IW, px = edge, x0 = edge, top0 = small ? 84 : 0, low = !small && H < 480; /* low: a phone held sideways */
  /* opening */
  { const { ww, z, y } = openWith(); says[0].y = y; const q = says[0], bx = small ? 20 : edge, sm = sample(ww * z + 14, z * 2.1, c => { c.font = `700 ${z}px Newsreader`; c.fillText("Hey,", 0, z * 0.79); c.fillText("I’m Sathvik.", 0, z * 1.71); }); shape.hello = i => i < sm.p.length ? o4(bx + sm.p[i][0], q.y + sm.p[i][1], sm.r, 1) : o4(bx + rn[i][0] * ww * z, q.y + rn[i][1] * z * 2, 0, 0); }
  /* every other block keeps the same left edge as the name, centred on the height of the screen */
  const mid = small ? null : H * 0.515; says.slice(1).forEach(q => { q.w = q.el.id === "love" ? WIDE : IW; q.el.style.width = `${q.w}px`; q.el.style.left = `${x0}px`; const h = q.el.offsetHeight, top = small ? top0 : clamp(mid - h / 2, low ? 62 : 104, H); q.h = h; q.top = top; { const g = document.createRange(); q.tw = Math.max(...q.kids.map(k => { g.selectNodeContents(k); return g.getBoundingClientRect().width; })); } q.el.style.top = `${top}px`; });
  const box = q => ({ a: q.r[0], b: q.r[1], x: px, y: q.top, w: q.tw, h: q.h });
  /* projects, and how Sathvik builds */
  const lay = (o, heads, parts, [a, b], big) => { const fh = small ? H * big[1] : low ? 40 : clamp(H * big[0], 110, 250), th = parseFloat(getComputedStyle(heads[0]).fontSize); parts.forEach(b => b.style.width = `${IW}px`); const bh = Math.max(...parts.map(b => b.offsetHeight)), gap = low ? 8 : small ? 16 : 26, g2 = low ? 6 : small ? 12 : 24, h = pad * 2 + fh + gap + th + g2 + bh, y = small ? top0 : Math.max(low ? 62 : 104, (H - h) * 0.47); Object.assign(o, { x: x0, fx: x0, fy: y + pad, fw: IW, fh, ty: y + pad + fh + gap + th / 2, y: y + pad + fh + gap + th + g2, k: small ? 0.62 : 0.56, step: th * 0.9, by: y + h + (small ? 30 : 58), box: { a, b, x: px, y, w: PW, h: h + (small ? 44 : 30) } }); };
  lay(job, titles, bodies, WHEEL, [0.20, 0.095]);
  { const th = parseFloat(getComputedStyle(steps[0]).fontSize), hh = craftH.offsetHeight, gap = low ? 10 : small ? 16 : 30, h = hh + gap + th * 1.16 * 4, y = small ? H * 0.105 + 26 : Math.max(low ? 74 : 0, H * 0.49 - h / 2); craftH.style.left = `${x0}px`; craftH.style.top = `${y}px`; Object.assign(cra, { x: x0, y: y + hh + gap, step: th * 1.16, box: { a: CR[0], b: CR[1], x: px, y, w: Math.max(craftH.offsetWidth, ...steps.map(e => e.offsetWidth)), h } }); }
  /* mirror */
  { probe.font = "400 100px Newsreader"; const ww = probe.measureText("Mirror").width / 100 * 0.99, fs = Math.min((small ? IW : W * 0.375) / ww, H * (low ? 0.22 : 0.27)); wEl.style.fontSize = `${fs}px`; intro.style.width = `${IW}px`; feats.forEach(f => f.style.width = `${IW}px`); const fh = Math.max(...feats.map(f => f.offsetHeight)), ih = intro.offsetHeight, y = small ? top0 - 6 : low ? 74 : Math.max(112, H * 0.172); mir.fs = fs; mir.k = small ? 0.42 : 0.34; mir.x = x0; mir.w = IW; mir.base = y + pad + fs * 0.74; mir.up = y + pad + fs * mir.k * 0.72; mir.ww = ww * fs; mir.wh = wip.offsetHeight; mir.iy = mir.base + fs * (small ? 0.70 : 0.75) + mir.wh + 10; mir.y = mir.up + (small ? 26 : low ? 32 : 46); mir.h = small ? H * 0.10 : low ? 52 : clamp(H * 0.18, 104, 200); mir.fy = mir.y + mir.h + (small || low ? 33 : 46); mir.go = [mir.iy + ih + 14, mir.fy + fh + (small ? 8 : 16)]; const end = Math.max(...mir.go) + go.offsetHeight + pad; const tallB = { x: px, y, w: PW, h: end - y }; mir.box = [{ a: MIR[0] + 0.35, b: 15.08, ...tallB, h: mir.go[0] + go.offsetHeight - y }, { a: 15.34, b: MIR[3], ...tallB }];
    const mw = ww * fs, ms = sample(mw + 20, fs, c => { c.font = `400 ${fs}px Newsreader`; c.letterSpacing = `${-0.022 * fs}px`; c.fillText("Mirror", 0, fs * 0.80); }, 0.7);
    shape.mirror = (i, t) => { if (i >= ms.p.length) return o4(x0 + rn[i][0] * mw, mir.base + rn[i][1] * fs * 0.5, 0, 0); const q = ms.p[i], dy = (fs * 0.80 - q[1]) * 0.80, k = clamp(dy / (fs * 0.66)); return o4(x0 + q[0] + Math.sin(dy * 0.13 - t * 2.1) * (1 + k * 6) + (rn[i][0] - 0.5) * k * 7, mir.base + dy + fs * 0.035, ms.r * (1 - k * 0.35), (1 - k * 0.62) * (rn[i][3] < 0.12 + k * 0.34 ? 0.10 : 0.9)); }; }
  panes = [...(small || low ? [{ a: -9, b: 0.85, x: px, y: says[0].y, w: says[0].el.offsetWidth, h: says[0].el.offsetHeight }] : []), ...says.slice(1, 3).map(box), job.box, ...mir.box, cra.box, ...says.slice(3).map(box)];
  icons.forEach(q => { const r = q.e.getBoundingClientRect(), b = $("#love").getBoundingClientRect(); q.x = r.left - b.left + x0 + r.width / 2; q.y = r.top - b.top + says[1].top + r.height / 2; q.r = r.width * 0.5; });
  { const r = $("nav").getBoundingClientRect(); G.U.bar.value.x = Math.max(r.bottom, document.querySelector("header div").getBoundingClientRect().bottom) * 1.95; } { const b = `${Math.ceil(small ? H * 0.105 : clamp((H - W / 2.39) / 2, H * 0.10, H * 0.17))}px`; barsEl.forEach(e => e.style.height = b); $("#view").style.setProperty('--bar', b); } const e0 = says.at(-1); links.forEach(a => { const c = a.querySelector("b"), l = a.lastElementChild; a._x = x0 + l.offsetLeft - a.offsetLeft + l.offsetWidth; const cr = c.getBoundingClientRect(); a._y = e0.top + cr.top - e0.el.getBoundingClientRect().top + cr.height / 2; });
}
const o4 = (() => { const o = [0, 0, 0, 0]; return (x, y, r, a) => { o[0] = x; o[1] = y; o[2] = r; o[3] = a; return o; }; })();
const mod = (a, n) => ((a % n) + n) % n, inIce = (x, y) => { const h = ramp(y, G.U.bar.value.x * 0.49, G.U.bar.value.x * 0.85); if (pane.o < 0.01 || !h) return h; const a = Math.max(x - pane.x - pane.w, 0), b = Math.max(pane.y - y, y - pane.y - pane.h, 0); return h * (1 - pane.o * Math.exp(-(a * a + b * b) / 4900)); }; let world = 0;
/* Weather. It thins out near the words, never over them */
shape.snow = (i, t) => { const r = rn[i]; if (i % 5) return o4(r[0] * W, r[1] * H, 0, 0); const z = 0.35 + r[2] * r[2] * 1.9, x = mod(r[0] * W * 1.2 + Math.sin(t * 0.5 + r[3] * 9) * 18 * z + world * 95 * z, W * 1.2) - W * 0.1, y = mod(r[1] * H * 1.1 + t * 26 * z, H * 1.1) - H * 0.05; return o4(x, y, z * 1.25, 0.9 * inIce(x, y)); };
shape.flies = (i, t) => { const r = rn[i]; if (i % 45) return o4(r[0] * W, r[1] * H, 0, 0); const x = mod(r[0] * W * 1.2 + Math.sin(t * 0.4 + r[3] * 9) * 40 + world * 60 * (0.4 + r[2]), W * 1.2) - W * 0.1, y = H * (0.10 + 0.74 * r[1]) + Math.sin(t * 0.7 + r[0] * 20) * 18; return o4(x, y, 0.9 + r[2] * 1.4, (0.2 + 0.75 * Math.abs(Math.sin(t * 0.9 + r[3] * 12))) * inIce(x, y)); };
shape.stars = (i, t) => { const r = rn[i]; if (i % 7) return o4(r[0] * W, r[1] * H * 0.5, 0, 0); const x = r[0] * W, y = r[1] ** 1.35 * H * 0.62; return o4(x, y, 0.45 + r[2] ** 6 * 1.7, (0.25 + 0.75 * Math.abs(Math.sin(t * 0.35 + r[3] * 15))) * inIce(x, y)); };
/* Each project acts itself out above its name. jk = how far you are through it */
const FN = small ? 1000 : 1900, jk = [0, 0, 0, 0, 0, 0], FLY = Math.floor(N / 45), air = i => i % 27 ? o4(rn[i][0] * W, rn[i][1] * H, 0, 0) : shape.flies(i / 9 % FLY * 45, clock), F = (x, y, r, a) => o4(job.fx + x * job.fw, job.fy + y * job.fh, r, a), dd = small ? 0.85 : 1.2; let clock = 0;
const mixed = Array.from({ length: 1200 }, (_, i) => (i * 7919) % 1200);
/* long answers, sorted into groups */
shape.j0 = (i, t) => { if (i >= FN) return air(i); const r = rn[i], row = i % 9, w = 0.45 + 0.55 * Math.abs(Math.sin(row * 2.7 + 1)), hole = Math.sin(r[0] * w * 41 + row * 5) + Math.sin(r[0] * w * 93 + row) > 1.0, u = r[3], g = u < 0.40 ? 0 : u < 0.70 ? 1 : u < 0.88 ? 2 : 3, q = ramp(jk[0] * 1.9 - 0.42 - r[1] * 0.45, 0, 0.45), tall = [0.95, 0.72, 0.43, 0.29][g]; return F(lerp(r[0] * w, (g + 0.5) / 4 + (r[2] - 0.5) * 0.17, q), lerp((row + 0.5) / 9 + (r[1] - 0.5) * 0.03, 1 - r[0] * tall, q) + Math.sin(q * 3.14) * -0.16, dd, hole ? 0.9 * q : 0.92); };
/* two voices taking turns */
shape.j1 = (i, t) => { if (i >= FN) return air(i); const r = rn[i], b = i % 56, u = (b + 0.5) / 56, who = Math.sin(t * 0.55 + jk[1] * 6), talk = u < 0.5 ? ramp(who, -0.25, 0.25) : 1 - ramp(who, -0.25, 0.25), c = u < 0.5 ? u * 2 : u * 2 - 1, env = Math.sin(c * 3.1416) ** 0.7, a = env * (0.06 + 0.92 * talk * Math.abs(Math.sin(b * 0.71 - t * 3.1) * Math.sin(b * 0.27 + t * 1.3))); return F(u + (r[2] - 0.5) * 0.006, 0.5 + (r[1] - 0.5) * a, dd, 0.45 + 0.5 * talk); };
/* one crowd, split in a blink */
shape.j3 = i => { if (i >= 1200) return air(i); const m = mixed[i], g = m < 520 ? 0 : m < 900 ? 1 : 2, c = i % 50, w = Math.floor(i / 50), n = m - [0, 520, 900][g], cw = [20, 15, 12][g]; if (small && (n % cw + Math.floor(n / cw)) % 2) return air(i); const q = ramp(jk[3], 0.36 + rn[i][0] * 0.05, 0.50 + rn[i][0] * 0.05), x1 = [0.0, 0.445, 0.77][g] + (n % cw) * 0.0196, rows = Math.ceil([520, 380, 300][g] / cw), y1 = 0.5 + (Math.floor(n / cw) - (rows - 1) / 2) * 0.037; return F(lerp((c + 0.5) / 50, x1 + 0.01, q), lerp((w + 0.5) / 24, y1, q), dd * 1.12, lerp(g === 0 ? 0.95 : 0.55, 0.92, q)); };
/* people round tables, one speaking at a time */
shape.j4 = (i, t) => { if (i >= FN) return air(i); const r = rn[i], tb = i % 5, seat = Math.floor(i / 5) % 8, q = ramp(jk[4] * 1.8 - 0.35 - tb * 0.05, 0, 0.5), R0 = Math.min(job.fw / 5.6 / 2, job.fh * 0.46), a = seat / 8 * 6.283 + tb * 0.5 + t * 0.07, say = Math.max(0, Math.cos(t * 0.9 + tb * 1.7 - seat * 0.785)) ** 8, d = Math.sqrt(r[2]) * R0 * (0.17 + 0.10 * say), b = r[1] * 6.283, sx = [0.09, 0.34, 0.52, 0.71, 0.93][tb], sy = [0.62, 0.30, 0.72, 0.34, 0.66][tb]; return o4(job.fx + lerp(sx, (tb + 0.5) / 5, q) * job.fw + Math.cos(a) * R0 * 0.74 + Math.cos(b) * d, job.fy + lerp(sy, 0.5, q) * job.fh + Math.sin(a) * R0 * 0.74 + Math.sin(b) * d, dd, 0.5 + 0.5 * say); };
/* numbers standing up to be seen */
const BAR = [0.34, 0.46, 0.40, 0.58, 0.52, 0.71, 0.66, 0.90];
shape.j5 = (i, t) => { if (i >= FN) return air(i); const r = rn[i]; if (i % 6 === 0) { const x = r[0], k = x * 7, j = Math.min(6, Math.floor(k)), y = lerp(BAR[j], BAR[j + 1], k - j); return F((x * 7 + 0.5) / 8, 1 - y * 0.86 - 0.12 + (r[1] - 0.5) * 0.018, dd * 1.1, x < ramp(jk[5], 0.35, 0.75) ? 1 : 0); } const b = i % 8, h = BAR[b] * 0.86 * ramp(jk[5] * 1.6 - b * 0.05, 0.05, 0.5) * (1 + 0.025 * Math.sin(t * 1.3 + b)); return F((b + 0.5) / 8 + (r[2] - 0.5) * 0.075, 1 - r[1] * h, dd, 0.62); };
/* What Mirror does, acted out by the same dots: rows, groups, the doubtful few, learning, and themes over time */
const ROWS = 12, GR = [0, 1, 0, 2, 0, 1, 3, 0, 2, 1, 3, 0], fd = Array.from({ length: FN }, (_, i) => { const r = rn[i], row = i % ROWS, g = GR[row]; return { row, g, x: r[0], doubt: r[3] < 0.10, a: r[1] * 6.283, d: Math.sqrt(r[2]) }; }), GS = [0, 1, 2, 3].map(g => Math.sqrt(GR.filter(q => q === g).length / 5));
const gap = (row, x) => { const q = x * 9 + row * 3.7; return Math.sin(q * 2.3) + Math.sin(q * 5.1 + row) > 1.05; }, R4 = g => Math.min(mir.h * 0.44, mir.w * 0.135) * GS[g], disc = (f, t, r, a) => o4(mir.x + mir.w * GX[f.g] + Math.cos(f.a + t * 0.05) * f.d * R4(f.g), mir.y + mir.h * 0.55 + Math.sin(f.a + t * 0.05) * f.d * R4(f.g), r, a);
shape.f0 = (i, t) => { if (i >= FN) return air(i); const f = fd[i], w = 0.55 + 0.45 * Math.abs(Math.sin(f.row * 2.7 + 1)); return o4(mir.x + f.x * mir.w * w, mir.y + (f.row + 0.5) / ROWS * mir.h + (rn[i][1] - 0.5) * 3.4, dd, gap(f.row, f.x * w) ? 0 : 0.95); };
shape.f1 = (i, t) => i >= FN ? air(i) : disc(fd[i], t, dd, 0.95);
shape.f2 = (i, t) => { if (i >= FN) return air(i); const f = fd[i]; if (!f.doubt) return disc(f, t, dd, 0.5); const a = f.a + t * 0.25; return o4(mir.x + mir.w * 0.5 + Math.cos(a) * mir.w * 0.30 * (0.92 + f.d * 0.10), mir.y + mir.h * 0.03 + Math.sin(a) * mir.h * 0.05, dd * 1.5, 0.65 + 0.35 * Math.sin(t * 3 + f.a)); };
shape.f3 = (i, t) => { if (i >= FN) return air(i); const f = fd[i]; if (!f.doubt) return disc(f, t, dd, 0.8); const q = R4(f.g) + 7, a = f.a + t * 0.5; return o4(mir.x + mir.w * GX[f.g] + Math.cos(a) * q, mir.y + mir.h * 0.55 + Math.sin(a) * q, dd * 1.5, 1); };
shape.f4 = i => { if (i >= FN) return air(i); const f = fd[i], x = f.x, y = f.g === 0 ? 0.75 - 0.52 * x + 0.05 * Math.sin(x * 9) : f.g === 1 ? 0.32 + 0.22 * Math.sin(x * 4.2) : f.g === 2 ? 0.88 - 0.12 * Math.sin(x * 6 + 1) : 0.55 + 0.30 * x * x; return o4(mir.x + x * mir.w, mir.y + mir.h * (y + (rn[i][1] - 0.5) * 0.032), dd, 0.95); };
/* A spark round each icon as its word lights up */
shape.love = (i, t) => { if (i >= 450) return o4(rn[i][0] * W, rn[i][1] * H, 0, 0); const q = icons[i % icons.length], r = rn[i], g = q.on ? (performance.now() - q.t) / 1000 : 0, k = 1 - Math.exp(-g * 2.6), a = r[0] * 6.283 + t * 0.35 * (r[3] > 0.5 ? 1 : -1); return o4(q.x + Math.cos(a) * q.r * (1 + k * (0.55 + r[1] * 1.5)), q.y + Math.sin(a) * q.r * (1 + k * (0.45 + r[1] * 1.2)), 0.6 + r[2] * 0.9, q.on ? ramp(g, 0, 0.15) * Math.exp(-g * 1.5) * 0.95 : 0); };
/* The last page: stars, and paw prints that walk to whichever link you are looking at */
const PADS = [[0, 0.16, 0.36, 0.28], [-0.36, -0.20, 0.13, 0.17], [-0.13, -0.42, 0.13, 0.18], [0.13, -0.42, 0.13, 0.18], [0.36, -0.20, 0.13, 0.17]], NP = small ? 6 : 8; let pickY = 0, pickX = 0, pickT = 0, footX = 0, footY = 0;
shape.night = (i, t) => { if (i % 3) return shape.stars(i * 7 % N, t); const n = Math.floor(i / 3), k = n % NP, r = rn[i], u = k / (NP - 1), v = u + 0.02, P = PADS[r[0] < 0.42 ? 0 : 1 + Math.floor((r[0] - 0.42) / 0.1451)], a = r[1] * 6.283, d = Math.sqrt(r[2]), sz = small ? 12 : 22, lx = (P[0] + Math.cos(a) * d * P[2]) * sz, ly = (P[1] + Math.sin(a) * d * P[3]) * sz, bx = small ? footX : lerp(footX, pickX, 0.35), by = small ? lerp(footY, pickY, 0.75) : footY /* on a phone they climb the left side, clear of Musu */, px = u => (1 - u) * (1 - u) * footX + 2 * u * (1 - u) * bx + u * u * pickX, py = u => (1 - u) * (1 - u) * footY + 2 * u * (1 - u) * by + u * u * pickY, h = Math.atan2(py(v) - py(u), px(v) - px(u)) + Math.PI / 2, e = k % 2 ? 1 : -1, x = px(u) + Math.cos(h) * e * sz * 0.62, y = py(u) + Math.sin(h) * e * sz * 0.62; return o4(x + Math.cos(h) * lx - Math.sin(h) * ly, y + Math.sin(h) * lx + Math.cos(h) * ly, small ? 0.8 : 1.1, (small && k === NP - 2 ? 0 : 1) * ramp(pickT * 7 - k, 0, 1) * (0.25 + 0.6 * u)); };
const FLOW = [[0, "hello"], [0.7, "hello"], [1.35, "love"], [3.2, "love"], [3.7, "snow"], [5.0, "snow"], [5.6, "flies"], [WHEEL[0] - 0.05, "flies"], [WHEEL[0] + 0.12, "j" + JOBS[0].fig], ...JOBS.slice(1).map((_, k) => k + 1).flatMap(k => [[WHEEL[0] + one * k - 0.17, "j" + JOBS[k - 1].fig], [WHEEL[0] + one * k + 0.17, "j" + JOBS[k].fig]]), [WHEEL[1] - 0.12, "j" + JOBS.at(-1).fig], [12.0, "flies"], [13.5, "flies"], [14.3, "mirror"], [15.2, "mirror"], [15.7, "f0"], ...[1, 2, 3, 4].flatMap(k => [[MIR[2] + fn * k - 0.18, "f" + (k - 1)], [MIR[2] + fn * k + 0.22, "f" + k]]), [20.5, "f4"], [21.0, "flies"], [27.9, "flies"], [28.4, "stars"], [29.7, "stars"], [30.3, "night"], [99, "night"]];
function crowd(s, t, wd) {
  clock = t; JOBS.forEach((j, i) => jk[j.fig] = clamp((s - WHEEL[0]) / one - i)); const [fa, fb, fk] = seg(FLOW, s), f0 = shape[fa[1]], f1 = shape[fb[1]], same = fa[1] === fb[1], hi = fa[1] === "hello", sharp = hi ? (same ? (greeted ? 1 : ramp(S.form, 0.72, 1)) : 1 - ramp(fk, 0, 0.10)) : 0, all = S.form * (1 - film.hush) * (1 - wd * (s < 1 ? 0.85 : 0));
  for (let i = 0; i < N; i++) { const a = f0(i, t); let x = a[0], y = a[1], r = a[2], o = a[3]; if (hi) o *= 1 - sharp; if (!same) { const oa = o, b = f1(i, t), d = rn[i][3] * 0.42, q = ramp(fk, d, d + 0.58); if (q > 0) { const w = Math.sin(q * Math.PI); x = lerp(x, b[0], q) + Math.sin(rn[i][0] * 21 + q * 3) * w * W * 0.035; y = lerp(y, b[1], q) + Math.cos(rn[i][1] * 21 + q * 3) * w * H * 0.05 - w * 12; r = Math.max(lerp(r, b[2], q), w * 0.9); o = Math.max(lerp(o, b[3], q), w * 0.5 * Math.max(oa, b[3])); } } dp[i * 3] = x; dp[i * 3 + 1] = y; da[i * 2] = r; da[i * 2 + 1] = o * all; }
  dotG.attributes.position.needsUpdate = dotG.attributes.a.needsUpdate = true;
}

/* ── Every frame ── */
const S = { s: 0, form: 0 }; let sL = 0, D = 0, ph = 0, run = 0, still2 = 1, vS = 0, vT = 0, lastS = 0, jump = 0, gust = 0, gustV = 0, pet = 0, side = 0, tall = 0, wet = 0; const col = new THREE.Color(), tmp = new THREE.Color(), dirV = new THREE.Vector3(), scaleY = new THREE.Matrix4().makeScale(1, -1, 1), size2 = new THREE.Vector2(), up1 = new THREE.Vector3(0, 1, 0), at = { yaw: 0, nod: 0, ex: 0, ey: 0 };
/* Hands: the pointer strokes Musu, a drag on the empty view turns the camera */
const ptr = { x: 0, y: 0, on: false, down: false, px: 0, py: 0 }, view = { x: 0, y: 0, vx: 0, vy: 0, wide: 0 }, ray = new THREE.Raycaster(), nd = new THREE.Vector2(), stage = $("#view");
const aim = e => { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = 1 - e.clientY / innerHeight * 2; ptr.on = true; };
const overMusu = () => { ray.setFromCamera(nd.set(ptr.x, ptr.y), cam); return !!L.hitTest(ray.ray); };
addEventListener("pointermove", e => { aim(e); if (ptr.down) { const dx = (e.clientX - ptr.px) / innerWidth, dy = (e.clientY - ptr.py) / innerHeight; view.vx = dx * 3.4; view.vy = dy * 1.2; view.x += view.vx; view.y += view.vy; ptr.px = e.clientX; ptr.py = e.clientY; } });
addEventListener("pointerdown", e => { if (e.button || e.target !== cv) return; aim(e); if (overMusu()) return; ptr.down = true; ptr.px = e.clientX; ptr.py = e.clientY; document.body.classList.add("drag"); });
const drop = e => { ptr.down = false; document.body.classList.remove("drag"); if (e.pointerType === "touch") ptr.on = false; }; addEventListener("pointerup", drop); addEventListener("pointercancel", drop); document.documentElement.addEventListener("pointerleave", () => { ptr.on = false; });
$("#hint").textContent = matchMedia("(pointer: coarse)").matches ? "Swipe sideways. Stroke the fur." : small ? "Drag sideways. Stroke the fur." : "Drag to look around. Stroke the leopard’s fur.";
let pick = null; const links = [...document.querySelectorAll("#end a")]; links.forEach(a => ["pointerenter", "focus"].forEach(n => a.addEventListener(n, () => { if (pick !== a) { pick = a; pickT = 0; } })));
const singles = () => [L.skin.material, A.trees.material, A.peaks.material, ...L.eyes.map(e => e.material)];
/* The way back (climb.js): on, which step of the climb (i), where (x, y), how fast, how far through a leap (q), lean of the body, camera height,
   how far the last shot has turned into the opening one (turn), and how far Musu has sat down (sit) */
const other = { on: false, i: 0, x: 0, y: 0, v: 0, q: 0, pitch: 0, cam: 0, room: 0, turn: 0, sit: 0, go: false, since: 0, cut: 0 }, TOP = 0.95, LAST = STEPS.length - 1, TL = 1.3;
/* the place on the climb that belongs to a place in the story. Never in the air: always one bank or the other */
const climbAt = s => { if (s < TOP) return 0; const x = lerp(-9.2, -75, clamp((bend(s, 0, 1) - 1) / (SCREENS - 1))); for (let i = 0; i < LAST; i++) { const a = STEPS[i].go, b = STEPS[i + 1].land; if (x > a && x < b) return x - a < b - x ? a : b; } return x; };
const putAt = x => { let i = LAST; while (i > 0 && STEPS[i].land > x + 0.001) i--; other.i = i; other.x = Math.min(x, STEPS[i].go); other.q = 0; other.y = other.cam = heightOn(i, other.x); other.pitch = STEPS[i].tilt; other.turn = other.sit = 0; D = other.x; };
function climb(s, d) {
  const o = other, goal = climbAt(s); if (window.__snap) { putAt(goal); o.v = 0; still2 = 1; ph = D / (strideOf(0) * GROW); run = 0; return 0; }
  /* a very fast scroll: the shot dissolves to a place nearer by, so the last leap is always seen */
  if (!o.q && goal - o.x > 17 && performance.now() - o.cut > 1500) { o.cut = performance.now(); G.keep(); gsap.killTweensOf(film, "fade"); film.fade = 1; gsap.to(film, { fade: 0, duration: 0.9, ease: "sine.inOut" }); putAt(goal ? goal - 5 : -11.4); o.v = 1.2; L.reset(); }
  const P = STEPS[o.i], N = STEPS[o.i + 1]; let tilt = P.tilt, lift = 0;
  if (o.q) {
    const was = o.q, l = N.land - P.go; o.q += d / TL; const q = Math.min(o.q, 1), u = clamp((q - 0.2) / 0.62), a = heightOn(o.i, P.go), b = heightOn(o.i + 1, N.land - 0.55);
    o.x = P.go + (q < 0.2 ? 0.25 * (q / 0.2) : q < 0.82 ? 0.25 + (l - 0.80) * u : l - 0.55 * (1 - (q - 0.82) / 0.18) ** 2); lift = 4 * 0.85 * u * (1 - u); const g = q < 0.2 ? heightOn(o.i, o.x) : q < 0.82 ? lerp(a, b, u) : heightOn(o.i + 1, o.x); o.y = g + lift;
    tilt = q < 0.16 ? P.tilt + 0.10 : q < 0.82 ? Math.atan2(b - a + 3.4 * (1 - 2 * u), l - 0.8) * 0.62 : N.tilt; if (was < 0.82 && q >= 0.82) O.burst(o.x + 0.2, heightOn(o.i + 1, o.x)); o.v = l / TL; if (o.q >= 1) { o.i++; o.q = 0; o.v = 0.7; o.go = true; }
  } else {
    const on = goal > P.go + 0.01 && o.i < LAST, stop = on ? P.go : goal, gap = stop - o.x; if (gap < 0.02 && !on) o.go = false; else if (goal - o.x > (goal ? 1.0 : 0.05)) o.go = true;
    const want = o.go ? Math.min(clamp(0.95 + (goal - o.x) * 0.42, 1.1, o.i === LAST ? 1.5 : 4.2), Math.sqrt((on ? 1.0 : 0.0016) + 2 * 2.6 * Math.max(0, gap))) : 0; o.v = Math.max(0, o.v + clamp(want - o.v, -8 * d, 4.5 * d)); o.x = Math.max(o.x, Math.min(o.x + o.v * d, stop)); if (gap < 0.02 && !on) o.v = 0; if (on && o.x >= P.go - 0.004) o.q = 1e-4; o.y = heightOn(o.i, o.x);
  }
  D = o.x; vD = o.v; o.pitch += (tilt - o.pitch) * (1 - Math.exp(-d * (o.q ? 11 : 9))); { /* the camera sees the leap coming, rises with it and gives it room */ const q = o.q, air = q ? ramp(q, 0.04, 0.30) * (1 - ramp(q, 0.80, 1)) : 0, goalY = q ? lerp(heightOn(o.i, P.go), heightOn(o.i + 1, N.land), ramp(q, 0.05, 0.62)) + lift * 0.45 : o.y; o.cam += (goalY - o.cam) * (1 - Math.exp(-d * (q ? 9 : 4.5))); o.room += (air - o.room) * (1 - Math.exp(-d * (air > o.room ? 6 : 2))); }
  if (o.i === LAST || (o.i === LAST - 1 && o.q)) o.turn = Math.min(1, o.turn + d / 4.2); if (o.i === LAST && o.x > -0.03 && o.v < 0.15) o.sit = Math.min(1, o.sit + d / 1.5);
  const sp = o.q ? 0.5 : o.v / GROW; run += (ramp(sp, 2.3, 4.4) - run) * (1 - Math.exp(-d * 3)); if (!o.q) ph += o.v * d / (strideOf(run) * GROW); still2 += ((sp < 0.12 ? 1 : 0) - still2) * (1 - Math.exp(-d * (sp < 0.12 ? 3.2 : 9))); jump = 0; O.step(d); return o.v;
}
/* Along the path, easing in and out of every walk */
const glide = k => { const a = 0.14, v = 1 / (1 - a); return k < a ? v * k * k / (2 * a) : k > 1 - a ? 1 - v * (1 - k) ** 2 / (2 * a) : v * (k - a / 2); };
const inLeap = x => x > LEAPS[0] && x < LEAPS[1], [JA, JB] = [21.3, 30], leapX = q => { const l = JB - JA; return q < 0.12 ? 0 : q < 0.20 ? 0.25 * ((q - 0.12) / 0.08) ** 2 : q < 0.82 ? 0.25 + (l - 0.85) * (q - 0.20) / 0.62 : l - 0.6 * (1 - (q - 0.82) / 0.18) ** 2; };
const where = x => { if (inLeap(x)) return JA + leapX((x - LEAPS[0]) / (LEAPS[1] - LEAPS[0])); const [a, b, k] = seg(PATH, x); return lerp(a[1], b[1], glide(k)); };
/* Musu only ever walks forward. Scrolling back never turns it round: the story is then told over the climb that brought it to the ridge (see cross) */
const FROM = [-1, 5.15, 13.45, 23.15, 29.55], UPTO = [3.05, 11.75, 21.45, 28.05, 99], chapter = x => { let c = 0; while (c < 4 && x >= FROM[c + 1] - 0.001) c++; return c; };
const stopAt = x => { let i = 0; while (i < PATH.length - 2 && (x >= PATH[i + 1][0] || PATH[i + 1][1] === PATH[i][1])) i++; while (i < PATH.length - 2 && PATH[i + 2][1] !== PATH[i + 1][1]) i++; return PATH[i + 1][1]; };
const ground = x => { const c = chapter(x); if (inLeap(x)) return LEAPS[0]; return x <= UPTO[c] + 0.12 ? (c === 3 ? x : Math.min(x, c ? FROM[c] : 0)) : x; };
function follow(s, dt) {
  const d = dt / 1000, before = D; if (other.on) return climb(s, d); if (window.__snap || quiet) { sL = quiet && inLeap(s) ? (s < 22.1 ? LEAPS[0] : LEAPS[1]) : s; D = where(sL); ph = D / (strideOf(0) * GROW); run = 0; still2 = window.__snap && Math.abs(where(sL + 0.01) - D) > 0.005 ? 0 : 1; jump = 0; return 0; }
  /* A very long jump down the page: Musu turns to dust, and forms again at the new place */
  if (jump > 0) { jump += d; if (jump > 0.45 && jump - d <= 0.45) { sL = Math.max(0, s - 0.25); if (inLeap(sL) || inLeap(s)) sL = s < 21.75 ? LEAPS[0] : LEAPS[1]; D = where(sL); L.reset(); G.keep(); film.fade = 1; gsap.to(film, { fade: 0, duration: 0.8, ease: "sine.inOut" }); } if (jump > 1.5) jump = 0; if (jump < 0.45) return 0; } else if (s - sL > 4.5) jump = 0.001;
  const q = (sL - LEAPS[0]) / (LEAPS[1] - LEAPS[0]), flying = inLeap(sL) && q > 0.17; let goal = Math.max(s, ground(sL)); if (flying) goal = LEAPS[1] + 0.001; /* never stop in the air */ else if (inLeap(s)) goal = s < 21.75 ? LEAPS[0] : LEAPS[1]; if (!flying) goal = Math.max(goal, ground(sL));
  const g = goal - sL, slope = inLeap(sL) ? 0 : Math.abs(where(sL + 0.02) - where(sL - 0.02)) / 0.04, late = 1 + Math.max(0, Math.abs(g) - 1.1) * 0.9;
  const cap = inLeap(sL) ? (LEAPS[1] - LEAPS[0]) / 1.55 : slope > 0.3 ? Math.min(4.5 * Math.min(late, 1.45) / slope, 3) : 1.9 * late, brake = slope > 0.3 ? Math.sqrt(2 * 6 / slope * Math.abs(g)) : 99, lim = Math.min(cap, brake), to = flying ? cap : clamp(g * 3.4, -lim, lim); /* Two soft steps, so weight shifts before speed does */ vT += (to - vT) * (1 - Math.exp(-d * (inLeap(sL) ? 40 : 9))); vS += (vT - vS) * (1 - Math.exp(-d * (inLeap(sL) ? 22 : 11)));
  let next = sL + vS * d; if (Math.abs(g) < 0.0004) next = goal; if (!flying) next = Math.max(next, ground(sL)); /* and a real body can only gather speed so fast */ if (!inLeap(sL) && !inLeap(next)) { const v1 = (where(next) - D) / Math.max(d, 0.004), most = Math.min(vD + 9 * d, 0.18 + Math.sqrt(2 * 6.5 * Math.max(0, stopAt(sL) - D))); if (v1 > most && v1 > 0) { const k = most / v1; next = sL + (next - sL) * k; vS *= Math.max(k, 0.9); } } sL = clamp(next, 0, TOTAL); D = where(sL);
  const v = (D - before) / Math.max(d, 0.004), sp = inLeap(sL) ? 0 : Math.abs(v) / GROW; vD = Math.max(0, v); run += (ramp(sp, 2.3, 4.4) + 0.5 * ramp(sp, 4.4, 7) - run) * (1 - Math.exp(-d * 3)); if (!inLeap(sL)) ph += Math.abs(D - before) / (strideOf(run) * GROW); still2 += ((sp < 0.12 ? 1 : 0) - still2) * (1 - Math.exp(-d * (sp < 0.12 ? 3.2 : 9))); return v;
}
/* ── The cut ──
   Going back is never a walk in reverse. The bars close, the camera pulls away to a wide shot, and that shot dissolves into the
   earlier place, where the camera is already moving in. While it lasts, snow and sparks run backwards.
   pull: 0 the scene's own framing, 1 the wide shot. hush: how far the words have gone. bars: letterbox. */
const film = { on: false, to: 0, pull: 0, hush: 0, fade: 0, bars: 0, hold: false, back: 0, t: 0 }, LEAD = [[0, 0.01, 0], [4.9, 6.2, 0.55], [13.7, 15.2, 0.75], [23, 28, 0.5], [29.9, 99, 0.9]], wordsEl = $(".words"), barsEl = [...document.querySelectorAll(".bar35")], placeEl = $("#place");
const PLACES = [[3.3, "The mountain"], [11.9, "The forest"], [21.6, "The lake"], [28.6, "The open plain"], [99, "Nightfall"]], placeOf = s => PLACES.find(([a]) => s < a)[1]; let lastWheel = 0, lastDown = 0, lastHand = 0;
function hop(to) {
  if (quiet) { lenis.scrollTo(toPx(to), { immediate: true }); return; }
  if (!film.on && Math.abs(to - S.s) < 0.9 && chapter(to) === chapter(sL) && !other.on) { lenis.scrollTo(toPx(to), { duration: 1 }); return; }
  film.to = to; if (film.on) return; film.on = film.hold = true; film.back = to < S.s ? 1 : 0; lenis.stop(); gsap.killTweensOf(film);
  placeEl.textContent = `${film.back ? "Earlier" : "Later"}. ${placeOf(to)}.`;
  gsap.to(film, { hush: 1, duration: 0.26, ease: "power1.out" }); gsap.to(film, { pull: 1, duration: 0.72, ease: "power2.in", onComplete: () => {
    const s = film.to; placeEl.textContent = `${film.back ? "Earlier" : "Later"}. ${placeOf(s)}.`; G.keep(); film.fade = 1; film.t = performance.now(); const lead = film.back && s < 22 ? 0 : (LEAD.find(([a, b]) => s >= a && s <= b) || [0, 0, 0])[2];
    lenis.start(); lenis.scrollTo(toPx(s), { immediate: true, force: true }); lenis.stop(); S.s = lastS = s; prevY = bend(s, 0, 1); sL = s - lead; D = where(sL); vS = vT = jump = gust = gustV = run = 0; still2 = lead ? 0 : 1; view.x = view.y = view.vx = view.vy = 0; inkV = inkAt(s); L.reset(); other.on = false;
    gsap.to(film, { fade: 0, duration: 0.95, ease: "sine.inOut" }); gsap.to(film, { pull: 0, duration: 2.0, ease: "power3.out" }); gsap.to(film, { hush: 0, duration: 0.7, ease: "power1.out", delay: 0.72 }); gsap.delayedCall(0.95, () => { film.on = false; film.back = 0; });
  } });
}
/* The scroll stays closed until the hand, or the glide of a trackpad, has stopped pushing back */
addEventListener("wheel", e => { const n = performance.now(); if (e.deltaY < 0) lastWheel = n; else if (e.deltaY > 0) lastDown = n; lastHand = n; }, { passive: true }); ["touchmove", "keydown"].forEach(n => addEventListener(n, () => { lastHand = performance.now(); }, { passive: true }));
addEventListener("keydown", e => { if (e.target.closest?.("input,textarea") || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === "Home" && S.s > 0.9) { e.preventDefault(); hop(0); } });
const release = () => { if (!film.hold || !film.t) return; const n = performance.now(), e = n - film.t; if (e > 420 && (n - lastWheel > 130 || lastDown > lastWheel || e > 1700)) { film.hold = false; film.t = 0; lenis.start(); } };
/* Scrolling back. A small step back only brings the words back, so a line can be read again. Keep going, and the picture dissolves
   into the climb (climb.js): the same words, told over how Musu got to the ridge. The scroll is never held. At the top of the
   page Musu leaps onto the ridge, walks up and sits, the camera comes round, and the story stands where it began.
   Scroll down before that, and the story's own scene returns at the spot you are at. */
let acc = 0, fwd = 0, idle = 0, prevY = 0, pace = 0;
function cross(on, s) {
  G.keep(); gsap.killTweensOf(film, "fade"); film.fade = 1; gsap.to(film, { fade: 0, duration: on ? 1.15 : 1.0, ease: "sine.inOut" }); other.on = on; other.since = performance.now(); acc = fwd = 0; gust = gustV = run = 0; vS = vT = jump = 0; view.x = view.y = view.vx = view.vy = 0;
  const home = !on && other.sit >= 1; if (on) { const g = climbAt(s); putAt(g ? g - 3.2 : -11.4); other.v = 1.2; other.go = true; other.cut = other.since; still2 = 0; } else { sL = inLeap(s) ? (s < 22.1 ? LEAPS[0] : LEAPS[1]) : s; D = where(sL); still2 = 1; vD = 0; }
  if (!home) L.reset();
}
function backward(s, dt) {
  const y = bend(s, 0, 1), dy = y - prevY, d = Math.max(dt, 4) / 1000; prevY = y; pace += (dy / d - pace) * (1 - Math.exp(-d * 7)); if (film.on || quiet) { acc = fwd = 0; return; }
  if (dy < -1e-5) { acc -= dy; fwd = 0; idle = 0; } else if (dy > 1e-5) { fwd += dy; acc = 0; idle = 0; } else { idle += dt; if (idle > 700) acc = fwd = 0; }
  if (performance.now() - other.since < 900) return; const top = s < 0.95;
  if (other.on) { if (fwd > 0.16 || (top && other.sit >= 1 && other.turn >= 1)) cross(false, s); return; }
  if (Math.max(s, sL) < 1.7 || jump > 0 || (inLeap(sL) && sL > LEAPS[0] + 0.2)) return; if (acc > 0.6 || (s < sL - 0.5 && s < ground(sL) - 0.1 && acc > 0.1)) cross(true, s);
}
/* On a phone the words have the top and Musu the rest. If a text comes down further than Musu's ears, the camera lowers and steps back just enough */
let room = 0; const clear = (s0, s, o, d, snap, wd) => { const bot = (pane.y + pane.h) / H * pane.o, T = o ? HEAD2 : HEAD, [a, b, k] = seg(T, o ? s0 : s), top = lerp(a[1], b[1], k), need = small ? clamp(bot + 0.045 - top, 0, 0.30) * (1 - wd) * (1 - film.pull) : 0; room = snap ? need : room + (need - room) * (1 - Math.exp(-d * 4)); return top; };
let inkV = 0, wt = 0, vD = 0; /* how much of the fur this computer can carry */ let lean = 1, leanTo = 1;
function frame(t, dt = 16.7) {
  const s0 = S.s, d = dt / 1000, snap = window.__snap; if (!snap) { backward(s0, dt); release(); } follow(s0, dt); wt += d * (film.back ? -5 : 1); const o = other.on, s = o ? 0 : sL, near = o ? ramp(other.turn, 0, 1) : 1; /* the climb belongs to the ridge where the story starts */  world = D;
  const ds = (s0 - lastS) / Math.max(d, 0.004); lastS = s0;
  { const w = clamp(ds * 0.22, -0.5, 0.5); gustV += ((w - gust) * 42 - gustV * 11) * Math.min(d, 0.03); gust += gustV * Math.min(d, 0.03); if (snap) gust = gustV = 0; } const br = s < 4 ? 0.20 : s < 12 ? 0.02 : s < 22.8 ? 0.07 : s < 28.5 ? 0.15 : 0.12; L.uni.wind.value.set(-br - gust * 0.6, Math.abs(gust) * 0.06, gust * 0.12);

  /* Light and air */
  const [ma, mb, mk] = o ? seg(WHEN2, D) : seg(WHEN, s), m0 = SKIES[ma[1]] || MOOD[ma[1]], m1 = SKIES[mb[1]] || MOOD[mb[1]], e = ramp(mk, 0, 1), U = A.W, mc = (o, n) => o.value.copy(m0[n]).lerp(m1[n], e); mc(U.skyA, "a"); mc(U.skyB, "b"); mc(U.glow, "glow"); mc(U.fogC, "fog"); mc(U.key, "key"); mc(U.sky, "sky");
  U.cloud.value = lerp(m0.cloud, m1.cloud, e); U.keyDir.value.set(...m0.dir).lerp(dirV.set(...m1.dir), e).normalize(); U.fog.value.set(lerp(m0.f[0], m1.f[0], e), lerp(m0.f[1], m1.f[1], e)); L.uni.rim.value.copy(U.key.value).multiplyScalar(0.95); U.D.value = D;
  const ink = inkV = snap ? inkAt(s) : inkV + (inkAt(s) - inkV) * (1 - Math.exp(-d * 9)), inkC = ink > 0.5 ? "#F6F2E8" : "#12171A"; if (document.body.dataset.ink !== inkC) { document.body.dataset.ink = inkC; document.body.style.color = inkC; }
  { const [x, y, k] = seg(WHEN, s0); col.set(MOOD[x[1]].dot).lerp(tmp.set(MOOD[y[1]].dot), ramp(k, 0, 1)); } if (s0 > 5.9 && s0 < 12) col.set(MOOD.jungle.dot); else if (s0 > 13.4 && s0 < 21) col.set(MOOD.lake.dot); L.uni.dust.value.copy(col); dotM.uniforms.glow.value = ink;
  const lakeP = s > 12 && s < 23.6, pk = Math.max(1 - ramp(s, 3.6, 4.3), ramp(s, 27.5, 28.8), ramp(s, 12.4, 13.2) * (1 - ramp(s, 22.6, 23.4)) * 0.7); A.peaks.visible = pk > 0.01; A.peaks.material.uniforms.peaks.value = pk; A.peaks.position.set(D + 2, lakeP ? 4.4 : 0, 0); A.peaks.rotation.y = TURN[s < 8 ? 0 : s < 25 ? 1 : 2];
  O.group.visible = o; A.ground.visible = !o; if (o) { O.sight(D); A.peaks.position.y = other.cam * 0.82; O.U.camY.value = other.cam + 1; O.U.floorY.value = other.q ? lerp(heightOn(other.i, D), heightOn(other.i + 1, D), ramp(other.q, 0.45, 0.55)) : other.y; }
  const wood = !o && D < 31 && s > 2.75; U.grow.value = ramp(s, 2.8, 3.9) * (1 - ramp(s, 22.1, 22.7)); A.forest.forEach(x => x.visible = wood); A.rays.visible = A.haze.visible = wood && D < 19; A.grass.visible = !o && D > 13; U.voice.value = ramp(s, 4.0, 5.2) * (1 - ramp(s, 11.9, 12.7)); A.ground.position.x = Math.round(D / GRID) * GRID; A.water.visible = !o && D > 11.9 && D < 44; U.aur.value = ramp(s, 28.9, 30.2);
  L.look.skyA.value.copy(U.skyA.value); L.look.skyB.value.copy(U.skyB.value); const pu = s < 4 ? lerp(0.31, 0.34, ramp(s, 3.4, 4)) : s < 12.4 ? 0.34 : s < 28.6 ? 0.30 : lerp(0.30, 0.40, ramp(s, 28.6, 29.8)); L.look.pupil.value += (pu - L.look.pupil.value) * (snap ? 1 : 1 - Math.exp(-d * 2)); L.look.glow.value = Math.max(ramp(s, 4, 5) * (1 - ramp(s, 11.8, 12.8)) * 0.18, ramp(s, 28.8, 30) * 0.6);

  /* The leopard */
  const wk = walkPose(ph, run, still2), P = n => n === "walk" ? wk : POSES[n], [aa, ab, ak] = seg(ACT, s), leaping = o ? other.q > 0 : inLeap(s); let pose, hop = 0;
  if (o) pose = other.q ? leapPose(other.q, wk, wk) : other.sit ? stepMix(wk, POSES.sit, other.sit) : wk; else if (leaping) { let q = (s - LEAPS[0]) / (LEAPS[1] - LEAPS[0]); pose = leapPose(q, POSES.stand, wk); const u = clamp((q - 0.2) / 0.62); hop = 1.15 * 4 * u * (1 - u); } else pose = aa[1] === ab[1] ? P(aa[1]) : stepMix(P(aa[1]), P(ab[1]), ak);
  const shot = (T, x) => { const [a, b, k] = seg(T, x); return a.map((v, i) => lerp(v, b[i], ramp(k, 0, 1))); }, c = o ? shot(SHOTS, s0).map((v, i, a) => near ? lerp(v, shot(CAM, Math.min(s0, 1))[i], near) : v) : shot(CAM, s), drinking = ramp(s, 13.6, 13.9) * (1 - ramp(s, 20.9, 21.05));
  L.group.position.set(D, o ? other.y : hop, 0); L.group.rotation.z = o ? other.pitch : 0; L.group.updateMatrixWorld(true);
  /* Where Musu looks: the pointer, a link, or straight ahead */
  let want = 0, wx = 0, wy = 0; const head = L.muzzle().applyMatrix4(L.group.matrixWorld); if (pick && s > 29.6) { nd.set(pick._x / W * 2 - 1, 1 - pick._y / H * 2); want = 1; } else if (ptr.on) { nd.set(ptr.x, ptr.y); want = drinking > 0.5 || leaping ? 0.25 : still2 > 0.6 ? 1 : 0.45; }
  /* With nobody at the pointer it looks for itself: at you, at the words, down the path */
  let own = 0; if (!want && !quiet && !snap && !leaping) { const w = life.aim; if (w !== 'ahead') { own = 1; if (w === 'words') nd.set(small ? -0.3 : -0.55, small ? 0.5 : 0.05); else if (w === 'far') nd.set(0.9, 0.25); else nd.set(0, 0); } }
  if (want || own) { ray.setFromCamera(nd, cam); dirV.copy(ray.ray.direction).multiplyScalar(cam.position.distanceTo(head) * (own && life.aim === 'you' ? 0.02 : own && life.aim === 'far' ? 1.3 : 0.55)).add(ray.ray.origin).sub(head).applyAxisAngle(up1, -L.group.rotation.y); wx = Math.atan2(-dirV.z, dirV.x); wy = Math.atan2(dirV.y, Math.hypot(dirV.x, dirV.z)); } const kk = snap ? 1 : 1 - Math.exp(-d * 3.6);
  if (own) want = drinking > 0.5 ? 0.06 : still2 > 0.6 ? 0.55 : 0.22; const turnTo = want ? clamp(wx - c[7], -0.75, 0.75) : 0; at.yaw += (turnTo * 0.62 * want - at.yaw) * kk; at.nod += ((want ? clamp(wy, -0.4, 0.4) * 0.4 * want : 0) - at.nod) * kk;
  if (ptr.on && !quiet) ray.setFromCamera(nd.set(ptr.x, ptr.y), cam); const touch = L.stroke(ptr.on && !ptr.down ? ray.ray : null, d), rub = touch && touch.moved > 0.002; pet += ((rub ? 1 : 0) - pet) * (1 - Math.exp(-d * (rub ? 5 : 0.8)));
  /* Snow comes off in one good shake, just inside the forest; water after the leap */
  if (!quiet && !snap) { if (o) wet = 1; else if (s > 5.72 && !wet) { wet = 1; life.shakeNow(); } if (!o && s < 4.6) wet = 0; }
  const B = life.step(t, snap || quiet ? 0 : d, { moving: 1 - still2, look: turnTo, heed: want * ramp(Math.abs(turnTo - at.yaw), 0.05, 0.4), pet, drink: drinking, effort: clamp(run) * (1 - still2), leap: leaping ? 1 : 0 });
  /* Eyes get there first, the head follows */
  const ke = snap ? 1 : 1 - Math.exp(-d * 26); at.ex += ((want ? clamp(wx - c[7] - at.yaw, -0.30, 0.30) : 0) - at.ex) * ke; at.ey += ((want ? clamp(wy - at.nod, -0.20, 0.16) : 0) - at.ey) * ke; const gx = at.ex + B.eyeX, gy = at.ey + B.eyeY;
  L.pose(pose, { t, dt: snap ? 0 : d, yaw: c[7] + at.yaw, nod: c[8] + at.nod + B.nod + pet * 0.07, tilt: pet * 0.12, floor: 0, life: B }); L.look.gaze.value.set(Math.cos(gx) * Math.cos(gy), Math.sin(gy), -Math.sin(gx) * Math.cos(gy)); L.look.lid.value = snap ? 0 : B.lid;
  const fj = jump > 0 ? (jump < 0.45 ? 1 - ramp(jump, 0, 0.42) : ramp(jump, 0.5, 1.5)) : 1; L.uni.form.value = Math.min(S.form, fj); L.face.visible = L.uni.form.value > 0.86; L.group.updateMatrixWorld(true); L.trail(snap || quiet ? 0 : d); 
  L.tongue.visible = B.lap > 0.02; if (L.tongue.visible) { L.tongue.position.copy(L.mouth()); L.tongue.scale.set(0.015, 0.012 + 0.034 * B.lap, 0.018); L.tongue.position.y -= 0.030 * B.lap; }
  L.face.userData.whiskers.rotation.x = B.sniff * 0.05; L.face.userData.whiskers.material.color.copy(U.key.value).multiplyScalar(0.55).add(U.sky.value); U.lap.value = Math.max(0, U.lap.value + ((B.lap > 0.05 ? 0.95 : 0) - U.lap.value) * Math.min(1, d * 1.6)); U.muzzle.value.copy(head); if (leaping && !o) { U.lap.value = 0.5; U.muzzle.value.set(JA + 0.4, 0, 0); }

  /* Camera: the scene's own framing, how far you have turned it, and a little depth from the pointer */
  const ek = snap ? 0 : 1 - Math.exp(-d * 2.2); side += ((ptr.on && !coarse ? ptr.x : 0) - side) * ek; tall += ((ptr.on && !coarse ? ptr.y : 0) - tall) * ek;
  const free = o ? 0 : Math.max(1 - ramp(s, 2.9, 3.6), ramp(s, 29.6, 30.2)), lim = lerp(0.52, 99, free); if (!ptr.down) { view.x += view.vx; view.y += view.vy; view.vx *= Math.exp(-d * 3.2); view.vy *= Math.exp(-d * 5); const pull = Math.min(Math.abs(ds) * 1.6, 5) * d + (free < 0.5 ? d * 0.5 : 0); if (Math.abs(ds) > 0.05) view.x = Math.atan2(Math.sin(view.x), Math.cos(view.x)); view.x -= view.x * Math.min(1, pull); view.y -= view.y * Math.min(1, pull + d * 0.2); } if (Math.abs(view.x) > lim) { view.x = clamp(view.x, -lim, lim); view.vx = 0; } view.y = clamp(view.y, -0.03, 0.42); const turned = Math.abs(Math.atan2(Math.sin(view.x), Math.cos(view.x))); view.wide += (((ptr.down ? 1 : 0) + ramp(turned, 0.15, 0.7) > 0.5 ? free : 0) - view.wide) * (1 - Math.exp(-d * 2.6));
  const wd = view.wide, headAt = clear(s0, s, o && near < 0.5, d, snap, wd), drop = Math.min(room * 0.5, 0.09), up0 = (0.04 + 0.047 * near) * (1 - ramp(s, 0.8, 2.4)) /* the first scene sits higher, clear of the hint under it */, sight = small ? lerp(0.755 - up0, 0.62, wd) - 0.075 * film.bars - headAt : 1, back = small ? sight / Math.max(sight - (room - drop), sight * 0.35) : 1, pl = film.pull, live = snap || quiet ? 0 : 1, az = (90 - c[1] - at.yaw * 3) * Math.PI / 180 - view.x - side * 0.030 + pl * 0.20 + live * 0.007 * Math.sin(t * 0.17), el = c[2] * Math.PI / 180 * (1 - pl * 0.5) + view.y + wd * 0.05 + tall * 0.010, far = c[3] * (small ? lerp(1.84, 1.62, near) * back : Math.max(1, 1.6 / (W / H))) * (1 + other.room * (o ? 0.30 : 0)) * (1 + wd * 0.75) * (1 + pl * 0.95) * (1 + Math.max(0, film.bars - 0.5) * 0.28) * (1 + live * 0.010 * Math.sin(t * 0.21)), cy = c[5] + (o ? other.cam + other.room * 0.15 : hop * 0.42) + pl * 0.35; cam.position.set(D + c[4] - 0.12 + Math.sin(az) * Math.cos(el) * far, cy + Math.sin(el) * far, Math.cos(az) * Math.cos(el) * far); cam.lookAt(D + c[4] - 0.12, cy, 0); lean += (leanTo - lean) * Math.min(1, d * 1.6); L.density(small ? far * 0.8 : far, lean);
  if (small) cam.setViewOffset(W, H, -W * lerp(0.02, lerp(0.14, 0.27, ramp(-c[1], 58, 76)), near) * (1 - wd), -H * (lerp(0.255 - up0, 0.12, wd) - 0.075 * film.bars + drop), W, H); else cam.setViewOffset(W, H, -W * (c[6] + (H < 480 ? 0.085 * (1 - near) : 0) + (o ? 0.07 * 4 * near * (1 - near) + 0.03 * other.room : 0)) * (1 - wd * 0.45) * (1 - pl * 0.25), -H * (0.045 - 0.075 * film.bars), W, H); cam.updateMatrixWorld(); U.sun.value.set(lerp(0.40, 0.46, ramp(s, 21, 23)) + view.x * 1.1, small ? 0.42 : 0.47); U.tilt.value = -view.y * 1.1; U.spin.value = -view.x * 1.4;
  /* Paw prints start at Musu's feet */
  if (s0 > 29.4) { dirV.set(D + 0.3, 0.02, 0).project(cam); footX = (dirV.x * 0.5 + 0.5) * W - (small ? 30 : 60); footY = (0.5 - dirV.y * 0.5) * H + (small ? 6 : 14); if (small) { footX = W * 0.10; footY = H * 0.94; } const b = pick || links[2], k2 = snap ? 1 : 1 - Math.exp(-d * 5); /* clear of the longest row, so no print covers a name */ pickX += (Math.max(...links.map(a => a._x)) + (small ? 16 : 34) - pickX) * k2; pickY += (b._y - pickY) * k2; pickT = snap ? 9 : pickT + d; } else pickT = 0;

  /* The light the words are read by */
  air0(s0); const g = G.U; g.pane.value.set(pane.x, pane.y, pane.w, pane.h); g.o.value = pane.o * (1 - wd * 0.92) * S.form * (1 - film.hush); if (o && s0 < TOP) { g.pane.value.set(edge, H * 0.3, small ? W : W * 0.40, H * 0.3); g.o.value = S.form * (1 - ramp(near, 0.75, 1)); } g.bar.value.y = S.form * (1 - wd); g.ink.value = ink; g.lamp.value.copy(U.fogC.value).lerp(tmp.set("#FFFFFF"), 0.55); g.time.value = t % 100; A.W.vale.value = o ? 1 - near : 0; g.low.value = o ? lerp(0.095, 0.115, near) : 0.115; g.soft.value = (1 - ramp(s0, 0.6, 1.2)) * (1 - wd) * (1 - film.hush); g.fade.value = film.fade; g.dof.value = SOFT.reduce((v, [a, b, c, e]) => Math.max(v, ramp(s, a, b) * (1 - ramp(s, c, e))), 0) * 0.94; g.zoom.value = 0.94 + 0.06 * film.fade;
  /* Letterbox: for the cuts, and for the long walks between scenes, where there is nothing to read */
  const thin = small || H < 480 ? 0 : Math.min(1, Math.max(0.6, (G.U.bar.value.x / 1.95 + 12) / barsEl[0].offsetHeight)), ending = quiet || o ? 0 : ramp(s0, 30.5, 30.8) * (1 - wd) * (1 - film.hush), wide = film.on || (ending && !small) || (!quiet && !snap && BARS.some(([a, b]) => s0 > a && s0 < b)) || (s0 > CR[0] - 0.2 && s0 < CR[1]) ? 1 : thin; film.bars = snap || quiet ? wide : film.bars + (wide - film.bars) * (1 - Math.exp(-d * 6.5)); if (film.bars < 0.002) film.bars = 0; { const low = Math.max(film.bars, ending); if (barsEl[0]._k !== film.bars || barsEl[1]._k !== low) { [film.bars, low].forEach((v, i) => { barsEl[i]._k = v; barsEl[i].style.transform = `scaleY(${v})`; }); document.body.classList.toggle("wide", film.bars > 0.42); } } placeEl.style.opacity = ramp(film.hush, 0.5, 1);

  /* Draw: shadow, reflection, world, calm air, dots */
  shade.matrixAutoUpdate = false; shade.matrix.copy(L.group.matrixWorld); if (o) shade.matrix.elements[13] -= O.U.floorY.value; shade.matrixWorldNeedsUpdate = true; R.setRenderTarget(sh); R.setClearColor(0, 1); R.clear(); if (L.uni.form.value > 0.5) R.render(shadeScene, ortho);
  if (A.water.visible && D > 13 && D < 38) { flip.projectionMatrix.copy(cam.projectionMatrix); flip.projectionMatrixInverse.copy(cam.projectionMatrixInverse); flip.matrixWorld.multiplyMatrices(scaleY, cam.matrixWorld); flip.matrixWorldInverse.copy(cam.matrixWorldInverse).multiply(scaleY); const M = singles(), n = L.fur.geometry.instanceCount, hide = [A.ground, A.water, A.rocks, A.vines, A.rays, A.haze], was = hide.map(x => x.visible); M.forEach(x => x.side = THREE.BackSide); hide.forEach(x => x.visible = false); L.fur.geometry.instanceCount = Math.floor(n * 0.20); U.res.value.set(rt.width, rt.height); R.setRenderTarget(rt); R.clear(); R.render(scene, flip); M.forEach(x => x.side = THREE.FrontSide); hide.forEach((x, i) => x.visible = was[i]); L.fur.geometry.instanceCount = n; }
  U.res.value.set(G.w, G.h); R.setRenderTarget(G.main); R.clear(); R.render(scene, cam); G.draw();
  words(s0); { const o = 1 - film.hush; if (wordsEl._k !== o) { wordsEl._k = o; wordsEl.style.opacity = o === 1 ? "" : o; wordsEl.style.transition = o === 1 ? "" : "none"; } } $("#up").style.opacity = ending; $("#hint").style.opacity = ramp(S.form, 0.9, 1) * (1 - ramp(s0, 0.25, 0.6)) * (1 - wd);
  crowd(s0, wt, wd); dotM.uniforms.col.value.copy(col); R.setRenderTarget(null); R.render(over, ortho);
}

await Promise.all(["700 200px Newsreader", "400 100px Newsreader", "500 20px 'Hanken Grotesk'", "400 20px 'Hanken Grotesk'"].map(x => document.fonts.load(x))); build(); addEventListener("resize", build);
/* Real links to places in the walk, and back from a project's page to the same spot */
const SPOT = { start: 0, work: 5.45, "mirror-story": 14.8, contact: 31, ...Object.fromEntries(JOBS.map((j, i) => [j.id, WHEEL[0] + one * (i + 0.5)])) };
document.querySelectorAll("nav a").forEach(a => a.addEventListener("click", ev => { ev.preventDefault(); const to = SPOT[a.hash.slice(1)]; history.replaceState({ s: S.s }, ""); history.pushState({ s: to }, "", a.hash); hop(to); }));
/* The browser's own Back and Forward: the same short cut, to the very spot that was left */
addEventListener("popstate", e => hop(e.state?.s ?? SPOT[location.hash.slice(1)] ?? 0));
const KEEP = "walk-at", kept = () => { try { return JSON.parse(sessionStorage.getItem(KEEP)); } catch { return null; } };
addEventListener("pagehide", () => { try { sessionStorage.setItem(KEEP, JSON.stringify(S.s)); } catch { /* private window: Back then uses the link's own place */ } });
{ const was = performance.getEntriesByType("navigation")[0]?.type === "back_forward" ? kept() : null, go = was ?? SPOT[location.hash.slice(1)]; if (go !== undefined) lenis.scrollTo(toPx(go), { immediate: true, force: true }); }
const story = () => bend(clamp(lenis.animatedScroll / Math.max(1, lenis.limit)) * SCREENS, 1, 0);
/* Draw every place once before the curtain opens, so nothing has to be prepared while you scroll */
{ window.__snap = true; const back = story(); S.form = 1; other.on = true; S.s = 20; frame(1, 16); S.s = 8; frame(1, 16); S.s = 0.5; frame(1, 16); other.on = false; for (const s of [0, 2, 4.2, 7, 13, 16, 22.1, 25, 29, 31, back]) { S.s = s; frame(1, 16); } R.getContext().finish(); window.__snap = false; S.s = lastS = back; prevY = bend(back, 0, 1); vS = vT = 0; L.reset(); }
document.body.classList.add("ready"); if (S.s < 0.2 && !quiet) { S.form = 0; gsap.to(S, { form: 1, duration: 3, ease: "power1.inOut", delay: 0.15 }); }
if (location.search.includes("test")) { window.J = { S, film, hop, O, other, cross, climbAt, putAt, STEPS, frame, L, A, R, G, cam, TOTAL, view, ptr, lenis, toPx, life, pane, get st() { return { sL, D, ph, run, still2, film, other, pet, gust, wide: view.wide }; } }; }
/* If a computer cannot keep up, the coat thins first (fewer, thicker hairs), then the scene is drawn a little softer. Nothing reloads and nothing pops */
let avg = 16, late = 0, up = 0, level = 1, wait = 0, was = 0, fine = false; const ease = dt => { if (fine || dt > 200) return; avg += (dt - avg) * 0.04; wait += dt; /* share of late frames over the last second or two: one hiccup does not count */ up += dt; late += ((dt > 21 ? 1 : 0) - late) * 0.015; if (leanTo === 1 && up > 3000 && late > 0.3) { leanTo = 0.6; wait = -900; } if (wait < 1400) return;
  if (was && avg > was * 0.93) { level = 1; fine = true; G.scale(1); return; } was = 0; if (avg > 20.5 && level > 0.62) { was = avg; level = Math.max(0.62, level - 0.12); G.scale(level); wait = 0; } };
const tick = (t, dt) => { lenis.raf(t * 1000); if (window.__hold) return; ease(dt); const to = story(); S.s = coarse && !quiet ? S.s + (to - S.s) * (1 - Math.exp(-dt / 70)) : to; frame(quiet ? 2 : t, Math.min(dt, 50)); };
gsap.ticker.lagSmoothing(0); gsap.ticker.add(tick); document.body.dataset.ready = "1";
