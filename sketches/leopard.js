/* A sketch, not part of the site: one snow leopard walks down one mountain.
   The dots of WHY? become its spots. All artwork is drawn here in code. */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis({ lerp: 0.085 });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);

const cv = document.getElementById("c"), ctx = cv.getContext("2d");
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ramp = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t)));
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ── The mountain: one line from the summit to the valley ── */
const X0 = 60, X1 = 9300, LAKE = [6500, 7950], STEP = 10, OFF = 1600, N = 1300;
const land = new Float32Array(N);
{
  let y = 0; const slope = x => {
    if (x < -40) return -0.7 * ramp(-x, 40, 420) - 0.12 * Math.sin(x * 0.012) * ramp(-x, 40, 420);
    const flat = Math.min(ramp(Math.abs(x - 60), 120, 420), 1 - ramp(x, LAKE[0] - 200, LAKE[0]) * (1 - ramp(x, LAKE[1], LAKE[1] + 200)), 1 - ramp(x, 8900, 9200));
    return flat * (0.24 + 0.15 * Math.sin(x * 0.0031) + 0.09 * Math.sin(x * 0.0087 + 1) + 0.05 * Math.sin(x * 0.023));
  };
  for (let i = 0; i < N; i++) { land[i] = y; y += slope(i * STEP - OFF) * STEP; }
  const top = land[OFF / STEP]; for (let i = 0; i < N; i++) land[i] -= top;
}
const ground = x => { const f = clamp((x + OFF) / STEP, 0, N - 2), i = Math.floor(f); return lerp(land[i], land[i + 1], f - i); };
const lakeY = ground((LAKE[0] + LAKE[1]) / 2);

/* ── Drawing helpers ── */
const spline = (p, closed, per = 8) => {
  const out = [], n = p.length, g = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let s = 0; s < per; s++) {
    const t = s / per, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
    out.push(b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)));
  }
  if (!closed) out.push(p[n - 1]);
  return out;
};
const poly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
const normal = (s, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1; return [-dy / m, dx / m]; };
/* A soft tube through [x, y, width] points: legs and tail */
const tube = (c, s) => {
  const l = [], r = [];
  s.forEach((p, i) => { const n = normal(s, i); l.push([p[0] + n[0] * p[2] / 2, p[1] + n[1] * p[2] / 2]); r.unshift([p[0] - n[0] * p[2] / 2, p[1] - n[1] * p[2] / 2]); });
  poly(c, l.concat(r)); c.fill();
  const e = s[s.length - 1]; c.beginPath(); c.arc(e[0], e[1], e[2] / 2, 0, 6.3); c.fill();
  c.beginPath(); c.arc(s[0][0], s[0][1], s[0][2] / 2, 0, 6.3); c.fill();
};
const onTube = (s, t, off) => { const f = clamp(t) * (s.length - 1), i = Math.min(s.length - 2, Math.floor(f)), n = normal(s, i), k = f - i; const w = lerp(s[i][2], s[i + 1][2], k) / 2; return [lerp(s[i][0], s[i + 1][0], k) + n[0] * off * w, lerp(s[i][1], s[i + 1][1], k) + n[1] * off * w]; };
const bend = (ax, ay, bx, by, l1, l2, dir) => {
  const dx = bx - ax, dy = by - ay, d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.5), a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), b = Math.atan2(dy, dx) + a * dir;
  return [ax + Math.cos(b) * l1, ay + Math.sin(b) * l1];
};

/* ── The leopard, facing right, feet at y = 0 ── */
const BODY = spline([[-132, -142], [-110, -174], [-66, -187], [-10, -180], [44, -180], [84, -192], [116, -204], [150, -190], [162, -158], [150, -122], [116, -86], [56, -70], [-6, -72], [-58, -84], [-106, -80], [-134, -108]], true);
const HEAD = spline([[112, -214], [128, -238], [150, -249], [170, -246], [184, -234], [200, -221], [206, -211], [201, -202], [190, -195], [170, -188], [146, -186], [122, -192]], true);
const inside = (P, x, y) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k; };
const LEGS = [{ hind: 1, far: 1, ph: 0.5 }, { hind: 0, far: 1, ph: 0.75 }, { hind: 1, far: 0, ph: 0 }, { hind: 0, far: 0, ph: 0.25 }];

const spots = [];
{
  const mids = [];
  for (let k = 0; k < 6000 && mids.length < 52; k++) {
    const x = lerp(-128, 150, rnd()), y = lerp(-206, -86, rnd());
    if (!inside(BODY, x, y) || !inside(BODY, x + 8, y - 8) || !inside(BODY, x - 8, y + 8) || y > -90 + (x > 90 ? -16 : 0)) continue;
    if (mids.every(m => Math.hypot((m[0] - x) * 0.85, m[1] - y) > 23.5)) mids.push([x, y]);
  }
  mids.forEach(([x, y]) => {
    const spine = y < -164, r = spine ? 4.4 : 8, n = spine ? 4 : 8, a0 = rnd() * 6.28, gap = Math.floor(rnd() * n);
    for (let i = 0; i < n; i++) if (spine || i !== gap) spots.push({ part: "body", a: x + Math.cos(a0 + i / n * 6.28) * r * 1.2, b: y + Math.sin(a0 + i / n * 6.28) * r, r: 2.5 + rnd() * 0.9 });
  });
  LEGS.forEach((l, i) => { for (let t = 0.12; t < 0.93; t += 0.065) [-0.55, 0.1, 0.62].forEach(o => { if (rnd() < 0.8) for (let q = 0; q < 2; q++) spots.push({ part: i, a: t + (rnd() - 0.5) * 0.03, b: o + (rnd() - 0.5) * 0.3, r: 1.5 + rnd() * 1.3 }); }); });
  for (let t = 0.08; t < 1; t += 0.062) for (let o = -0.8; o <= 0.8; o += 0.32) spots.push({ part: "tail", a: t + (rnd() - 0.5) * 0.012, b: o, r: t > 0.93 ? 4.6 : 3.2 });
  for (let k = 0, got = []; k < 1500 && got.length < 46; k++) {
    const x = lerp(116, 184, rnd()), y = lerp(-246, -196, rnd());
    if (!inside(HEAD, x, y) || Math.hypot(x - 177, y + 226) < 11 || (x > 172 && y > -218) || !got.every(m => Math.hypot(m[0] - x, m[1] - y) > 6)) continue;
    got.push([x, y]); spots.push({ part: "head", a: x, b: y, r: 1.1 + rnd() * 0.9 });
  }
  spots.forEach(s => { s.far = typeof s.part === "number" && LEGS[s.part].far; s.late = rnd(); s.x = s.y = 0; });
}
const HAIR = Array.from({ length: 460 }, () => [rnd() * (BODY.length - 1), 3 + rnd() * 5, (rnd() - 0.5) * 5]);

/* Work out where every part is for this moment */
function pose(x, t, look, dir) {
  /* Walking back up: read the slope mirrored, so the feet still land on it */
  const land = u => ground(x + dir * (u - x)), gh = land(x - 98), gf = land(x + 98), ang = Math.atan2(gf - gh, 196) * 0.9, cs = Math.cos(ang), sn = Math.sin(ang);
  const C = 156, A = 48, D = 0.64, ph = dir * x / C;
  const ox = x, oy = (gh + gf) / 2 + Math.sin(ph * 12.566) * 1.6 + Math.sin(t * 1.5) * 0.7 + 3;
  const W = (a, b) => [ox + a * cs - b * sn, oy + a * sn + b * cs];
  const hr = look + Math.sin(ph * 12.566 + 1) * 0.02 - ang * 0.55, hc = Math.cos(hr), hs = Math.sin(hr);
  const H = (a, b) => { const dx = (a - 128) * 1.17, dy = (b + 200) * 1.17; return W(126 + dx * hc - dy * hs, -184 + dx * hs + dy * hc); };
  const legs = LEGS.map(l => {
    const f = ((ph + l.ph) % 1 + 1) % 1, st = f < D, q = st ? f / D : (f - D) / (1 - D);
    const off = st ? A * (1 - 2 * q) : -A + 2 * A * ramp(q, 0, 1), lift = st ? 0 : Math.sin(q * Math.PI) * 20;
    const px = x + (l.hind ? -104 : 100) + off + (l.far ? 8 : 0), py = land(px) - 7 - lift - (l.far ? 3 : 0);
    const lie = Math.atan2(land(px + 8) - land(px - 8), 16), tilt = st ? 0 : Math.sin(q * Math.PI) * 0.5;
    if (l.hind) {
      const hip = W(-92, -130), hock = [px - 15 - tilt * 16, py - 42 + tilt * 8], knee = bend(hip[0], hip[1], hock[0], hock[1], 56, 52, -1);
      return { px, py, tilt, lie, s: spline([[...hip, 74], [...knee, 54], [...hock, 27], [px - 3, py - 3, 26]], false, 7) };
    }
    const sh = W(98, -128), wrist = [px - 4 - tilt * 12, py - 20 + tilt * 3], el = bend(sh[0], sh[1], wrist[0], wrist[1], 56, 57, 1);
    return { px, py, tilt, lie, s: spline([[...sh, 62], [...el, 44], [...wrist, 32], [px - 2, py - 3, 29]], false, 7) };
  });
  const sw = Math.sin(t * 0.9) * 9 + Math.sin(ph * 6.283) * 8;
  const tail = spline([[...W(-112, -144), 36], [...W(-154, -118), 34], [...W(-194, -72), 36], [...W(-242, -46 + sw * 0.4), 39], [...W(-292, -58 + sw), 39], [...W(-322, -92 + sw * 1.5), 32]], false, 9);
  return { W, H, legs, tail };
}
function drawBody(c, P, fur, farFur, ink, a, eye) {
  if (a <= 0) return;
  const leg = (l, col) => { c.fillStyle = col; tube(c, l.s); c.save(); c.translate(l.px, l.py); c.rotate(l.tilt * 0.7 + (l.tilt ? 0 : l.lie)); c.beginPath(); c.ellipse(5, -1, 23, 11, 0, 0, 6.3); c.fill(); c.restore(); };
  c.save(); c.globalAlpha *= a;
  P.legs.forEach((l, i) => LEGS[i].far && leg(l, farFur));
  spots.forEach(s => s.far && dot(c, s, P, ink, 0.55));
  c.fillStyle = fur; tube(c, P.tail);
  P.legs.forEach((l, i) => !LEGS[i].far && leg(l, fur));
  const B = BODY.map(p => P.W(p[0], p[1])); poly(c, B); c.fill();
  c.strokeStyle = fur; c.lineWidth = 1.3; c.lineCap = "round";
  const mid = P.W(10, -130);
  c.beginPath(); HAIR.forEach(([f, l, k]) => { const i = Math.floor(f), p = B[i], q = B[i + 1], x = lerp(p[0], q[0], f - i), y = lerp(p[1], q[1], f - i), n = normal(B, clamp(i, 1, B.length - 2)), o = n[0] * (x - mid[0]) + n[1] * (y - mid[1]) > 0 ? l : -l; c.moveTo(x, y); c.lineTo(x + n[0] * o - 3 + k * 0.4, y + n[1] * o + 1); }); c.stroke();
  const ear = (x, y, col) => { c.fillStyle = col; poly(c, spline([[x - 11, y + 9], [x - 9, y - 6], [x, y - 11], [x + 9, y - 5], [x + 10, y + 9]], true, 5).map(p => P.H(p[0], p[1]))); c.fill(); };
  ear(158, -248, farFur); c.fillStyle = fur; poly(c, HEAD.map(p => P.H(p[0], p[1]))); c.fill(); ear(136, -243, fur);
  const line = (pts, w) => { c.beginPath(); pts.map(p => P.H(p[0], p[1])).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineWidth = w; c.stroke(); };
  c.strokeStyle = ink; c.fillStyle = ink;
  line([[130, -238], [136, -247], [143, -240]], 2.6);
  poly(c, [[198, -218], [207, -214], [205, -207], [199, -210]].map(p => P.H(p[0], p[1]))); c.fill();
  line([[202, -207], [197, -201], [186, -200]], 1.6);
  poly(c, spline([[169, -226], [176, -231], [185, -226], [177, -222]], true, 5).map(p => P.H(p[0], p[1]))); c.fill();
  const e = P.H(178, -226.5); c.fillStyle = eye; c.beginPath(); c.arc(e[0], e[1], 2.5, 0, 6.3); c.fill();
  line([[185, -224], [190, -215]], 1.4);
  c.lineWidth = 0.7; c.globalAlpha *= 0.55; [[-204, 8], [-201, 14]].forEach(([y, d]) => line([[190, y], [168, y + d]], 0.8));
  c.restore();
}
const at = (s, P) => s.part === "body" ? P.W(s.a, s.b) : s.part === "head" ? P.H(s.a, s.b) : s.part === "tail" ? onTube(P.tail, s.a, s.b) : onTube(P.legs[s.part].s, s.a, s.b);
function dot(c, s, P, ink, al = 1) { const p = at(s, P); c.fillStyle = ink; c.globalAlpha *= al; c.beginPath(); c.arc(p[0], p[1], s.r, 0, 6.3); c.fill(); c.globalAlpha /= al; }

/* ── The word, in as many dots as the leopard has spots ── */
let W = 0, H = 0, K = 1, phone = false, word = [];
function build() {
  const dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; phone = W < 640;
  cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  K = phone ? W / 560 : Math.min(W / 1250, H / 760);
  const o = document.createElement("canvas"), q = o.getContext("2d", { willReadFrequently: true });
  const f = "700 200px Newsreader"; q.font = f; const w = q.measureText("Why?").width; o.width = w + 20; o.height = 290; q.font = f; q.textBaseline = "alphabetic"; q.fillText("Why?", 6, 205);
  const d = q.getImageData(0, 0, o.width, o.height).data, take = g => { const out = []; for (let y = g / 2, r = 0; y < o.height; y += g * 0.87, r++) for (let x = r % 2 ? g / 2 : 0; x < o.width; x += g) if (d[(Math.floor(y) * o.width + Math.floor(x)) * 4 + 3] > 120) out.push([x, y]); return out; };
  let g = 3; while (take(g).length > spots.length) g += 0.1;
  const pts = take(g); for (let i = pts.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pts[i], pts[j]] = [pts[j], pts[i]]; }
  const s = Math.min(W * (phone ? 0.86 : 0.56) / w, H * 0.46 / 200);
  word = spots.map((_, i) => { const p = pts[i % pts.length]; return [W / 2 + (p[0] - w / 2) * s, H * (phone ? 0.3 : 0.29) + (p[1] - 130) * s, g * s * 0.42]; });
}

/* ── Things planted along the way ── */
const LOVED = [["Films", 1950], ["Games", 2330], ["Songs", 2700], ["Training", 3110], ["Countries", 3560], ["Cultures", 4000]];
const SKILLS = ["Python   SQL   Statistics   Machine learning   Python   SQL   Statistics   Machine learning", "Gemini   Claude   OpenAI   Prompt design   Model routing   Gemini   Claude   OpenAI", "React   Next.js   Node.js   PostgreSQL   REST APIs   React   Next.js   Node.js", "BigQuery   Metabase   Streamlit   Git   Notion   BigQuery   Metabase   Streamlit"];
const FLAKES = Array.from({ length: 90 }, () => [rnd(), rnd(), 0.5 + rnd() * 1.5, rnd() * 6.28]);
const STARS = spots.map(() => [rnd(), rnd() ** 1.4 * 0.62, 0.5 + rnd() * 1.2]);
const says = [...document.querySelectorAll(".say")].map(el => ({ el, r: el.dataset.at.split(" ").map(Number) }));

const S = { p: 0 }; let facing = 1, want = 1, lastX = X0, still = 0;
gsap.to(S, { p: 1, ease: "none", scrollTrigger: { trigger: "#walk", start: "top top", end: "bottom bottom", scrub: 0.5 } });

function frame(time) {
  const t = time, p = S.p, go = ramp(p, 0, 0.1), x = lerp(X0, X1, clamp((p - 0.075) / 0.895));
  const dx = x - lastX; lastX = x; if (Math.abs(dx) > 0.25) { want = Math.sign(dx); still = 0; } else still += 1 / 60;
  facing += (want - facing) * 0.14;
  const dusk = ramp(p, 0.62, 0.76), night = ramp(p, 0.84, 0.93), sky = (a, b, c) => mix(mix(a, b, dusk), c, night);
  const top = sky([233, 235, 234], [178, 190, 201], [13, 17, 25]), low = sky([250, 250, 248], [229, 226, 222], [49, 59, 76]);
  const snow = sky([251, 251, 250], [233, 236, 238], [122, 134, 152]), ink = sky([21, 23, 26], [28, 34, 44], [10, 13, 19]), text = mix(mix([21, 23, 26], [22, 28, 38], dusk), [240, 240, 236], night);
  const G = ctx.createLinearGradient(0, 0, 0, H); G.addColorStop(0, rgb(top)); G.addColorStop(1, rgb(low)); ctx.fillStyle = G; ctx.fillRect(0, 0, W, H);

  const camX = x + (phone ? 0 : 20), camY = (ground(x - 260) + ground(x) * 2 + ground(x + 260)) / 4, sx = W * 0.5, sy = H * (phone ? 0.71 : 0.72);
  const toS = q => [(q[0] - camX) * K + sx, (q[1] - camY) * K + sy];

  /* Stars: the same dots, one last time */
  const box = says[says.length - 1].el.getBoundingClientRect();
  if (night > 0) STARS.forEach((s, i) => { if (s[0] * W > box.left - 14 && s[0] * W < box.right && s[1] * H > box.top - 8 && s[1] * H < box.bottom + 8) return; ctx.globalAlpha = night * (0.35 + 0.65 * Math.abs(Math.sin(t * 0.5 + i))); ctx.fillStyle = i % 9 ? "#F1F1EE" : "#FBEB9A"; ctx.beginPath(); ctx.arc(s[0] * W, s[1] * H, s[2], 0, 6.3); ctx.fill(); });
  ctx.globalAlpha = 1;
  /* Far mountains, slower the further away they are */
  [[0.05, 0.40, 250, 0.16], [0.12, 0.52, 200, 0.34], [0.24, 0.66, 150, 0.58]].forEach(([par, hy, amp, dark], i) => {
    const off = camX * K * par, fall = p * H * par * 0.5;
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let u = 0; u <= W + 6; u += 6) { const v = (u + off) / (300 + i * 40) + i * 9; const tri = q => Math.abs(((q % 1) + 1) % 1 - 0.5) * 2; ctx.lineTo(u, H * hy + fall - (tri(v * 0.5) * 0.62 + tri(v * 1.27 + 0.3) * 0.25 + tri(v * 3.1) * 0.09 + tri(v * 7.7) * 0.04) * amp * (H / 850)); }
    ctx.lineTo(W, H); ctx.closePath();
    const col = mix(top, sky([168, 176, 182], [120, 134, 150], [24, 30, 42]), dark), m = ctx.createLinearGradient(0, H * (hy - 0.24), 0, H * (hy + 0.22)); m.addColorStop(0, rgb(col)); m.addColorStop(1, rgb(low)); ctx.fillStyle = m; ctx.fill();
  });

  ctx.save(); ctx.translate(sx, sy); ctx.scale(K, K); ctx.translate(-camX, -camY);
  const l = camX - sx / K - 40, r = camX + (W - sx) / K + 40, deep = camY + (H - sy) / K + 60;
  /* Words standing on the slope */
  ctx.fillStyle = rgb(text); ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  const plant = (w, wx, size, a) => { if (wx < l - 500 || wx > r + 500) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(wx, ground(wx) - 4); ctx.rotate(Math.atan2(ground(wx + 90) - ground(wx - 90), 180)); ctx.font = `400 ${size}px Newsreader`; ctx.fillText(w, 0, 0); ctx.restore(); };
  ctx.fillStyle = rgb(mix(text, top, 0.42)); LOVED.forEach(([w, wx]) => plant(w, wx, 104, 1));

  const edge = (o = 0) => { ctx.beginPath(); for (let u = l; u <= r; u += 10) { const y = ground(u) + o; u === l ? ctx.moveTo(u, y) : ctx.lineTo(u, y); } };
  edge(); ctx.lineTo(r, deep); ctx.lineTo(l, deep); ctx.closePath();
  const sg = ctx.createLinearGradient(0, camY - 40, 0, deep); sg.addColorStop(0, rgb(snow)); sg.addColorStop(1, rgb(mix(snow, top, 0.75))); ctx.fillStyle = sg; ctx.fill();
  ctx.strokeStyle = rgb(ink, 0.5); ctx.lineWidth = 1.2; edge(); ctx.stroke();
  /* Layers in the ground, like a map */
  for (let i = 1; i < 9; i++) { ctx.strokeStyle = rgb(ink, 0.13 * (1 - i / 10)); ctx.beginPath(); let up = true; for (let u = l; u <= r; u += 14) { if ((u > LAKE[0] - 60 && u < LAKE[1] + 60)) { up = true; continue; } const y = ground(u) + i * 46 + Math.sin(u * 0.006 + i * 1.7) * 9; up ? ctx.moveTo(u, y) : ctx.lineTo(u, y); up = false; } ctx.stroke(); }
  /* Skills are written into those layers */
  if (r > 5080 && l < 6500) SKILLS.forEach((row, i) => {
    ctx.font = "500 25px 'Hanken Grotesk'"; ctx.textAlign = "left"; let u = 5230 + i * 34; const a = ramp(p, 0.565 + i * 0.012, 0.61 + i * 0.012);
    for (const ch of row) { const w = ctx.measureText(ch).width; if (u > l && u < r && u < 6440) { const y = ground(u) + 52 + i * 46; ctx.save(); ctx.globalAlpha = a * (1 - ramp(u, 6300, 6440)); ctx.fillStyle = rgb(text); ctx.translate(u, y); ctx.rotate(Math.atan2(ground(u + 12) - ground(u - 12), 24)); ctx.fillText(ch, 0, 0); ctx.restore(); } u += w; }
  });

  /* Footprints behind it */
  ctx.fillStyle = rgb(ink, 0.2);
  for (let f = Math.floor((x - 1500) / 78); f * 78 < x - 120; f++) { const u = f * 78; if (u < X0 + 40 || u < l) continue; const a = clamp(1 - (x - u) / 1500); ctx.globalAlpha = a; [[0, 0, 6, 2.6], [8, -1.5, 2, 1.3], [8, 2, 2, 1.3]].forEach(([a1, b1, r1, r2]) => { ctx.beginPath(); ctx.ellipse(u + a1, ground(u) + 7 + (f % 2) * 7 + b1, r1, r2, 0, 0, 6.3); ctx.fill(); }); }
  ctx.globalAlpha = 1;

  const P = pose(x, t, still > 1.5 ? Math.sin(t * 0.5) * 0.07 - 0.05 - night * 0.16 : -night * 0.16, facing < 0 ? -1 : 1);
  const flip = c => { if (facing < 0.98) { c.translate(x, 0); c.scale(Math.abs(facing) < 0.12 ? 0.12 : facing, 1); c.translate(-x, 0); } };
  const fur = sky([224, 222, 215], [232, 234, 234], [92, 102, 120]), far = sky([190, 189, 184], [186, 191, 196], [62, 71, 88]), born = ramp(p, 0.055, 0.105), eye = rgb(mix([172, 190, 178], [251, 235, 154], night));

  /* The frozen lake holds a reflection */
  if (r > LAKE[0] && l < LAKE[1]) {
    ctx.save(); ctx.beginPath(); ctx.moveTo(LAKE[0] - 60, lakeY);
    for (let u = LAKE[0] - 60; u <= LAKE[1] + 60; u += 20) { const d = Math.min(u - LAKE[0] + 60, LAKE[1] + 60 - u); ctx.lineTo(u, lakeY + 0.5 + Math.min(deep - lakeY, d * 0.35 + (d / 210) ** 3 * 130 + Math.sin(u * 0.02) * Math.min(6, d * 0.05))); }
    ctx.lineTo(LAKE[1] + 60, lakeY); ctx.closePath(); ctx.clip();
    const g = ctx.createLinearGradient(0, lakeY, 0, deep); g.addColorStop(0, rgb(mix(top, low, 0.4))); g.addColorStop(1, rgb(top)); ctx.fillStyle = g; ctx.fillRect(LAKE[0] - 60, lakeY, LAKE[1] - LAKE[0] + 120, deep - lakeY);
    ctx.translate(0, lakeY * 2); ctx.scale(1, -1); ctx.globalAlpha = 0.3; flip(ctx);
    drawBody(ctx, P, rgb(fur), rgb(far), rgb(ink), 1, eye); spots.forEach(s => !s.far && dot(ctx, s, P, rgb(ink)));
    ctx.restore();
  }
  /* Soft shadow, then the animal */
  ctx.save(); ctx.globalAlpha = born * 0.12; ctx.fillStyle = rgb(ink); ctx.translate(x - 6, (ground(x - 98) + ground(x + 98)) / 2 + 7); ctx.rotate(Math.atan2(ground(x + 98) - ground(x - 98), 196)); ctx.beginPath(); ctx.ellipse(0, 0, 165, 8, 0, 0, 6.3); ctx.fill(); ctx.restore();
  ctx.save(); flip(ctx); drawBody(ctx, P, rgb(fur), rgb(far), rgb(ink), born, eye); ctx.restore();
  ctx.restore();

  /* Dots: from the word to the coat */
  ctx.fillStyle = rgb(ink);
  spots.forEach((s, i) => {
    const e = ramp(go, 0.08 + s.late * 0.4, 0.55 + s.late * 0.45);
    if (e === 1 && s.far) return;
    const w = at(s, P); w[0] = x + (w[0] - x) * (Math.abs(facing) < 0.12 ? 0.12 : facing); const q = toS(w), h = word[i]; if (!h) return;
    const arc = Math.sin(e * Math.PI);
    const X = lerp(h[0], q[0], e) + arc * Math.sin(s.late * 40) * W * 0.09, Y = lerp(h[1], q[1], e) - arc * (20 + s.late * 70);
    ctx.beginPath(); ctx.arc(X, Y, lerp(h[2], s.r * K, e), 0, 6.3); ctx.fill();
  });

  ctx.fillStyle = night > 0.5 ? "#fff" : "#fff"; FLAKES.forEach(f => { const y = ((f[1] + t * 0.018 * f[2] + p * 2.2 * f[2]) % 1) * H, u = ((f[0] + Math.sin(t * 0.3 + f[3]) * 0.012 - p * 1.4 * f[2]) % 1 + 1) % 1 * W; ctx.globalAlpha = 0.75 * (1 - night * 0.5); ctx.beginPath(); ctx.arc(u, y, f[2], 0, 6.3); ctx.fill(); }); ctx.globalAlpha = 1;

  says.forEach(({ el, r: [a, b] }) => { const o = ramp(p, a, a + 0.022) * (1 - ramp(p, b - 0.018, b)); el.style.opacity = o; el.style.visibility = o ? "visible" : "hidden"; el.style.transform = `translateY(${(1 - ramp(p, a, a + 0.03)) * 26}px)`; });
  document.body.style.color = rgb(text);
}
Promise.all([document.fonts.load("700 200px Newsreader"), document.fonts.load("400 100px Newsreader"), document.fonts.load("500 25px 'Hanken Grotesk'")]).finally(() => { build(); addEventListener("resize", build); gsap.ticker.add(frame); });
