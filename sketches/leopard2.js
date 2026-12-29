/* Sketch 2, not part of the site: a real snow leopard walks from a summit,
   through a jungle of work, to Mirror, then through everything Sathvik loves.
   x is how far it has walked. Every scene is a range of x. */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { makeLeopard } from "./rig.js";
gsap.registerPlugin(ScrollTrigger);
const lenis = new Lenis({ lerp: 0.085 });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);

const $ = id => document.getElementById(id), A = "./assets/";
const bk = $("back"), ct = $("cat"), fr = $("front"), b = bk.getContext("2d"), f = fr.getContext("2d");
const clamp = (v, a = 0, c = 1) => Math.min(c, Math.max(a, v));
const ramp = (v, a, c) => { const t = clamp((v - a) / (c - a)); return t * t * (3 - 2 * t); };
const span = (v, a, c, d, e) => ramp(v, a, c) * (1 - ramp(v, d, e));
const lerp = (a, c, t) => a + (c - a) * t;
const mix = (a, c, t) => a.map((v, i) => lerp(v, c[i], t));
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ── The way ── */
const END = 15950, LAKE = [7050, 8620], FILM = [9560, 10380], GAME = [10560, 11380], SONG = [11560, 12320], HILL = [12380, 13000];
const S = 0.36, STEP = 10, OFF = 1800, N = 1900, land = new Float32Array(N);
{
  const slope = x => {
    if (x < 0) return -0.17 - 0.5 * ramp(-x, 520, 800);
    const down = span(x, 90, 330, 1900, 2500) * (0.2 + 0.1 * Math.sin(x * 0.005) + 0.07 * Math.sin(x * 0.013 + 1));
    const roll = span(x, 2300, 2800, 6500, 7000) * (0.03 + 0.09 * Math.sin(x * 0.0062) + 0.04 * Math.sin(x * 0.017));
    const later = span(x, 8700, 9000, 11200, 11500) * 0.05 * Math.sin(x * 0.007);
    const hill = -0.36 * span(x, HILL[0], HILL[0] + 170, HILL[1] - 120, HILL[1] + 60) + 0.2 * span(x, 13120, 13320, 13700, 13900);
    return down + roll + later + hill - 0.15 * span(x, 14350, 14650, 15350, 15700);
  };
  let y = 0; for (let i = 0; i < N; i++) { land[i] = y; y += slope(i * STEP - OFF) * STEP; }
  const top = land[OFF / STEP]; for (let i = 0; i < N; i++) land[i] -= top;
}
const ground = x => { const q = clamp((x + OFF) / STEP, 0, N - 2), i = Math.floor(q); return lerp(land[i], land[i + 1], q - i); };
const lakeY = ground(7800);

/* ── Words standing in the world ── */
const WORK = [["Prima", 3420, "Reads open answers and finds the pattern"], ["Voice agents", 4080, "45,000+ calls"], ["Transcripts", 4740, "Messy talk, one clear structure"], ["Cohorts", 5400, "25 minutes down to 20 seconds"], ["Focus groups", 6060, "What a room was really saying"]];
const LOVED = [["Films and series", (FILM[0] + FILM[1]) / 2], ["Games", (GAME[0] + GAME[1]) / 2], ["Songs", (SONG[0] + SONG[1]) / 2], ["Training", 12760], ["Countries", 13330], ["Cultures", 13900]];
const KNOW = ["Python   SQL   Statistics   Machine learning   Gemini   Claude   OpenAI   Prompt engineering", "Research   Interviews   Focus groups   Finding the real problem   Product sense   Storytelling", "React   Next.js   BigQuery   Metabase   Streamlit   Model routing   Structured outputs"];
const FLAKES = Array.from({ length: 130 }, () => [rnd(), rnd(), 0.4 + rnd() ** 2 * 2.6, rnd() * 6.28]);
const STARS = Array.from({ length: 240 }, () => [rnd(), rnd() ** 1.3 * 0.6, 0.4 + rnd() ** 3 * 1.5, rnd() * 6.28]);
const FLIES = Array.from({ length: 34 }, () => [rnd(), 0.2 + rnd() * 0.6, 0.6 + rnd() * 1.6, rnd() * 6.28]);
const says = [...document.querySelectorAll(".say")].map(el => ({ el, r: el.dataset.at.split(" ").map(Number) }));
const nameEl = document.querySelector(".name"), noteEl = document.querySelector(".note");

/* ── Pictures ── */
const pics = {};
const load = n => { const i = new Image(); i.src = `${A}${n}.webp`; return i.decode().then(() => { pics[n] = i; }); };
let W = 0, H = 0, K = 1, dpr = 1, phone = false, dots = [], pat = {}, tiny = document.createElement("canvas"), tc = tiny.getContext("2d");
function build() {
  dpr = Math.min(devicePixelRatio || 1, 1.75); W = innerWidth; H = bk.clientHeight; W = bk.clientWidth; phone = W < 640;
  [bk, fr].forEach(c => { c.width = W * dpr; c.height = H * dpr; });
  K = phone ? W / 620 : Math.min(W / 1300, H / 800); cat.size(Math.round(W * dpr), Math.round(H * dpr));
  const o = document.createElement("canvas"), q = o.getContext("2d", { willReadFrequently: true }), font = "700 200px Newsreader";
  q.font = font; const w = q.measureText("Why?").width; o.width = w + 20; o.height = 290; q.font = font; q.fillText("Why?", 6, 205);
  const d = q.getImageData(0, 0, o.width, o.height).data, g = phone ? 7 : 5.2, s = Math.min(W * (phone ? 0.84 : 0.46) / w, H * 0.4 / 200); seed = 5; dots = [];
  for (let y = g / 2, r = 0; y < o.height; y += g * 0.87, r++) for (let x = r % 2 ? g / 2 : 0; x < o.width; x += g) if (d[(Math.floor(y) * o.width + Math.floor(x)) * 4 + 3] > 120) dots.push([W * (phone ? 0.5 : 0.53) + (x - w / 2) * s, H * (phone ? 0.27 : 0.31) + (y - 130) * s, g * s * 0.43, rnd(), rnd(), rnd()]);
  /* Stand each project in a gap, so no trunk covers its name as it goes by */
  const n = pics["jungle-near"], jh = H * 1.02, m = document.createElement("canvas"), c = m.getContext("2d", { willReadFrequently: true }), cw = 600; m.width = cw; m.height = 1; c.drawImage(n, 0, n.height * 0.3, n.width, n.height * 0.12, 0, 0, cw, 1);
  const px = c.getImageData(0, 0, cw, 1).data, tw = n.width * jh / n.height, size = phone ? Math.min(66, W * 0.15) : Math.min(150, W * 0.092);
  let prev = 0;
  WORK.forEach(k => { let best = 1e9; k[3] = k[1]; if (phone) return; const half = k[0].length * size * 0.25;
    for (let o = -300; o <= 300; o += 10) { const wx = k[1] + o; let cost = Math.abs(o) * 0.02 + Math.max(0, prev + 590 - wx) * 0.5; for (let d = -half; d <= half; d += 12) { const u = (((W * (phone ? 0.52 : 0.52) + d + wx * 0.94 * K) % tw) + tw) % tw; cost += px[Math.floor(u / tw * cw) * 4 + 3] / 255 * 6; } if (cost < best) { best = cost; k[3] = wx; } } prev = k[3]; });
  pat = { snow: b.createPattern(pics.snow, "repeat"), moss: b.createPattern(pics.moss, "repeat") };
}

const Z = { p: 0 }; let facing = 1, want = 1, lastX = 0, still = 0, cat;
gsap.to(Z, { p: 1, ease: "none", scrollTrigger: { trigger: "#walk", start: "top top", end: "bottom bottom", scrub: 0.5 } });

/* A strip of picture that slides by, repeating */
const strip = (c, img, h, bottom, off, a) => { if (a <= 0.004) return; const w = img.width * h / img.height; c.globalAlpha = a; let u = -(((off % w) + w) % w); for (; u < W; u += w) c.drawImage(img, u, bottom - h, w + 0.6, h); c.globalAlpha = 1; };
/* A single wide picture that fills the screen and drifts */
const wide = (img, t, a, up = 0) => { if (a <= 0.004) return; const k = Math.max(W * 1.16 / img.width, H * 1.02 / img.height), w = img.width * k, h = img.height * k; b.globalAlpha = a; b.drawImage(img, -(w - W) * clamp(t), (H - h) * (1 - up), w, h); b.globalAlpha = 1; };
const range = (img, h, bottom, off, a) => { if (a <= 0.004) return; const k = Math.max(h / img.height, (W + 620) / img.width); b.globalAlpha = a; b.drawImage(img, -clamp(off, 0, img.width * k - W), bottom - img.height * k, img.width * k, img.height * k); b.globalAlpha = 1; };

function work(x, camX, sx, jungle) {
  WORK.forEach(([w, , line, wx]) => {
      const u = sx + (wx - camX) * K * 0.86 + (phone ? 0 : W * 0.05), d = Math.abs(u - W * 0.5) / W; if (d > 1) return; const a = jungle * (1 - (phone ? ramp(d, 0.24, 0.44) : ramp(d, 0.15, 0.29))), size = phone ? Math.min(66, W * 0.15) : Math.min(150, W * 0.092), y = H * (phone ? 0.27 : 0.33);
      b.globalAlpha = a; b.shadowColor = "rgba(10,28,16,.75)"; b.shadowBlur = 36 * dpr; b.fillStyle = "#F4F3E4"; b.font = `400 ${size}px Newsreader`; b.fillText(w, u, y); b.shadowBlur = 18 * dpr; b.font = `500 ${phone ? 16 : 21}px 'Hanken Grotesk'`; b.fillText(line, u, y + size * 0.42 + 8); b.shadowBlur = 0; b.globalAlpha = 1;
    });
}

function frame(t) {
  const p = Z.p, x = END * clamp((p - 0.066) / 0.9), wake = ramp(p, 0.028, 0.075), near = ramp(x, 15500, 15890);
  const dx = x - lastX; lastX = x; if (Math.abs(dx) > 0.3) { want = Math.sign(dx); still = 0; } else still += 1 / 60;
  facing += (want - facing) * 0.16; if (still > 2.5) want = 1;
  const face = Math.abs(facing) < 0.14 ? 0.14 * (facing < 0 ? -1 : 1) : facing;

  /* How much of each world is here */
  const jungle = span(x, 1720, 2420, 6640, 7080), dusk = ramp(x, 6640, 7080), train = ramp(x, 12720, 13260), night = ramp(x, 14080, 14560), water = span(x, 6800, 7050, 8600, 8900);
  const moss = ramp(x, 1850, 2350), earth = ramp(x, 6700, 7080), ice = ramp(x, 14140, 14540);

  const sx = W * lerp(phone ? 0.44 : 0.27, phone ? 0.52 : 0.47, ramp(x, 0, 900)) - (phone ? 0 : 0.1 * W * span(x, 6700, 7300, 8700, 9300)), sy = H * (0.8 - 0.14 * span(x, 6700, 7250, 8650, 9200) - 0.07 * ramp(x, 14100, 14600));
  const camX = x, camY = (ground(x - 240) + ground(x) * 2 + ground(x + 240)) / 4, X = u => (u - camX) * K + sx, Y = v => (v - camY) * K + sy, back = u => (u - sx) / K + camX;
  b.setTransform(dpr, 0, 0, dpr, 0, 0); f.setTransform(dpr, 0, 0, dpr, 0, 0); f.clearRect(0, 0, W, H);

  /* Sky */
  const g = b.createLinearGradient(0, 0, 0, H * 0.8), hi = mix(mix([176, 196, 214], [104, 142, 116], jungle), [11, 17, 30], night), lo = mix(mix([238, 240, 241], [196, 216, 186], jungle), [52, 68, 96], night);
  g.addColorStop(0, rgb(hi)); g.addColorStop(1, rgb(lo)); b.fillStyle = g; b.fillRect(0, 0, W, H);
  if (jungle < 1 && dusk < 1) { range(pics["peaks-far"], H * 0.8, sy + H * 0.02, 60 + x * 0.05 * K, 1 - jungle); range(pics["peaks-mid"], H * 0.72, sy + H * 0.17, 40 + x * 0.12 * K, 1 - jungle); }

  /* The jungle: each layer slides at its own speed */
  if (jungle > 0) {
    const jh = H * 1.02, base = sy + H * 0.1;
    strip(b, pics["jungle-back"], jh, base, x * 0.2 * K, ramp(jungle, 0, 0.6));
    const beam = b.createLinearGradient(W * 0.2, 0, W * 0.75, H); beam.addColorStop(0, "rgba(236,244,206,.34)"); beam.addColorStop(1, "rgba(236,244,206,0)");
    strip(b, pics["jungle-mid"], jh, base, x * 0.42 * K, ramp(jungle, 0.15, 0.8));
    b.globalAlpha = jungle; b.fillStyle = beam; for (let i = 0; i < 4; i++) { const u = ((i * 0.31 - x * 0.00016 + Math.sin(t * 0.13 + i) * 0.012) % 1.3 + 1.3) % 1.3 * W - W * 0.1, w = W * (0.05 + 0.03 * (i % 3)); b.beginPath(); b.moveTo(u + W * 0.12, -10); b.lineTo(u + W * 0.12 + w, -10); b.lineTo(u + w * 1.5 - W * 0.12, H); b.lineTo(u - W * 0.12, H); b.fill(); } b.globalAlpha = 1;
    /* The work, standing between the trees */
    b.textAlign = "center"; b.textBaseline = "alphabetic";
    if (!phone) work(x, camX, sx, jungle);
    strip(b, pics["jungle-near"], jh, sy + H * 0.09, x * 0.94 * K, ramp(jungle, 0.3, 1));
    if (phone) work(x, camX, sx, jungle); /* no room between trunks on a phone, so the names stand in front */
  }
  /* Sathvik's own evenings */
  if (dusk > 0 && train < 1) { wide(pics.dusk, (phone ? 0.34 : 0) + (x - 6700) / (phone ? 9600 : 6400), dusk, 0); }
  if (train > 0 && night < 1) wide(pics.train, (x - 12600) / 1800, train, 0.1);
  if (night > 0) {
    b.globalAlpha = night; b.fillStyle = g; b.fillRect(0, 0, W, H); b.globalAlpha = 1;
    STARS.forEach((s, i) => { b.globalAlpha = night * (0.3 + 0.6 * Math.abs(Math.sin(t * 0.45 + s[3]))); b.fillStyle = i % 9 ? "#F3F1EA" : "#FBE7A8"; b.beginPath(); b.arc(s[0] * W, s[1] * H, s[2], 0, 6.3); b.fill(); }); b.globalAlpha = 1;
    range(pics["peaks-far-night"], H * 0.8, sy + H * 0.02, 60 + (x - 14050) * 0.06 * K, night); range(pics["peaks-mid-night"], H * 0.72, sy + H * 0.17, 700 + (x - 14050) * 0.12 * K, night);
  }

  /* Words it passes while it travels */
  const l = back(-30), r = back(W + 30), tw = phone ? 84 : 118;
  b.textAlign = "center"; b.textBaseline = "alphabetic";
  LOVED.forEach(([w, wx], i) => {
    if (i === 0 || wx < l - 500 || wx > r + 500) return; const y = Y(ground(wx)) - (phone ? 0.3 : 0.4) * H * (i === 3 ? 1.12 : 1), tilt = i === 3 ? Math.atan2(ground(wx + 120) - ground(wx - 120), 240) * 0.9 : 0, q = clamp(1 - Math.abs(X(wx) - W / 2) / W);
    b.save(); b.translate(sx + (wx - camX) * K * 0.92, y); b.rotate(tilt); b.globalAlpha = 1 - (phone ? ramp(1 - q, 0.24, 0.46) : ramp(1 - q, 0.15, 0.29)); b.fillStyle = i < 4 ? "#0E231D" : "#F6F1E2"; b.shadowColor = "rgba(8,14,14,.5)"; b.shadowBlur = i < 4 ? 0 : 30 * dpr; b.font = `400 ${(phone ? 64 : 132) * (phone ? 1 : K)}px Newsreader`;
    /* Songs: the letters ride the sound */
    if (i === 2) { let u = -b.measureText(w).width / 2; b.textAlign = "left"; [...w].forEach((c, k) => { b.fillText(c, u, Math.sin(t * 2.6 + k * 0.9) * 12); u += b.measureText(c).width; }); b.textAlign = "center"; } else b.fillText(w, 0, 0);
    b.restore();
  });

  /* The ground */
  const path = (o = 0, x0 = l, x1 = r) => { b.beginPath(); for (let u = x0; u <= x1 + 8; u += 8) b.lineTo(X(u), Y(ground(u)) + o); };
  const fill = (paint, a) => { if (a <= 0.004) return; path(); b.lineTo(W + 60, H + 5); b.lineTo(-60, H + 5); b.closePath(); b.globalAlpha = a; b.fillStyle = paint; b.fill(); b.globalAlpha = 1; };
  const place = q => { const m = new DOMMatrix(); m.translateSelf(X(0) % (768 * 0.8), Y(0) % (768 * 0.8)); m.scaleSelf(0.8); q.setTransform(m); return q; };
  const shade = (c0, c1) => { const q = b.createLinearGradient(0, sy - 20, 0, H); q.addColorStop(0, c0); q.addColorStop(1, c1); return q; };
  if (moss < 1) { fill(place(pat.snow), 1); fill(shade("rgba(196,212,226,0)", "rgba(150,174,198,.55)"), 1); }
  if (moss > 0 && earth < 1) { fill(place(pat.moss), moss); fill(shade("rgba(10,24,14,.05)", "rgba(6,16,9,.86)"), moss); }
  if (earth > 0 && ice < 1) fill(shade("rgb(17,33,27)", "rgb(6,14,13)"), earth);
  if (ice > 0) { fill(place(pat.snow), ice); fill(shade("rgba(40,60,96,.72)", "rgba(12,20,38,.94)"), ice); }
  /* Grass on the edge */
  const grass = span(x, 1950, 2500, 14050, 14400) * (1 - water);
  if (grass > 0) {
    b.strokeStyle = rgb(mix([44, 76, 40], [12, 26, 21], dusk)); b.lineWidth = 1.7 * K; b.lineCap = "round"; b.globalAlpha = grass; b.beginPath();
    for (let i = Math.floor(l / 6); i * 6 < r; i++) { const h = Math.abs(Math.sin(i * 127.1) * 43758.5) % 1, h2 = Math.abs(Math.sin(i * 311.7) * 9631.7) % 1, u = i * 6 + h * 6; const gx = X(u), gy = Y(ground(u)) + 3, tall = (4 + h2 ** 3 * 22) * K, lean = (h - 0.4) * 14 * K + Math.sin(t * 0.9 + u * 0.01) * 2.4 * K; b.moveTo(gx, gy); b.quadraticCurveTo(gx + lean * 0.2, gy - tall * 0.6, gx + lean, gy - tall); }
    b.stroke(); b.globalAlpha = 1;
  }
  /* Still water */
  const ly = Y(lakeY) + 2 * K;
  if (water > 0) {
    b.save(); b.globalAlpha = 1; b.beginPath(); b.rect(0, ly, W, H - ly + 5); b.clip();
    b.save(); b.translate(0, ly * 2); b.scale(1, -1); wide(pics.dusk, (phone ? 0.34 : 0) + (x - 6700) / (phone ? 9600 : 6400), water, 0); b.restore();
    const q = b.createLinearGradient(0, ly, 0, H); q.addColorStop(0, "rgba(9,26,24,.5)"); q.addColorStop(1, "rgba(5,14,16,.82)"); b.globalAlpha = water; b.fillStyle = q; b.fillRect(0, ly, W, H - ly);
    b.strokeStyle = "rgba(226,234,214,.12)"; b.lineWidth = 1; for (let i = 0; i < 10; i++) { const y = ly + 5 + i * i * 3.2, u = W * ((i * 0.37 + Math.sin(t * 0.2 + i) * 0.03) % 1); b.beginPath(); b.moveTo(u - 90 - i * 14, y); b.lineTo(u + 90 + i * 14, y); b.stroke(); }
    b.restore();
  }
  /* Songs: the ground is a set of strings, and each step plays them */
  const song = span(x, SONG[0] - 420, SONG[0], SONG[1], SONG[1] + 360);
  if (song > 0) for (let k = 1; k < 6; k++) { b.beginPath(); for (let u = Math.max(l, SONG[0] - 160); u <= Math.min(r, SONG[1] + 160); u += 6) { const near = Math.exp(-(((u - x) / 330) ** 2)), e = span(u, SONG[0] - 160, SONG[0] + 60, SONG[1] - 60, SONG[1] + 160); b.lineTo(X(u), Y(ground(u)) + k * 24 * K + Math.sin(u * (0.018 + k * 0.006) - t * (3 + k)) * 11 * near * e * K); } b.strokeStyle = `rgba(246,225,176,${song * (0.75 - k * 0.09)})`; b.lineWidth = 1.5; b.stroke(); }
  /* What I know is written in the ground */
  const know = ramp(x, 14240, 14560) * (1 - near);
  if (know > 0) KNOW.forEach((row, i) => {
    const size = phone ? 25 : 27; b.font = `500 ${size * K}px 'Hanken Grotesk'`; b.textAlign = "left"; b.fillStyle = "#DCE4F0"; let u = 14330 + i * 70;
    for (const c of row) { const w = b.measureText(c).width / K; if (u > l && u < r) { b.save(); b.translate(X(u), Y(ground(u)) + (54 + i * 44) * K); b.rotate(Math.atan2(ground(u + 12) - ground(u - 12), 24)); b.globalAlpha = know * 0.86; b.fillText(c, 0, 0); b.restore(); } u += w; }
  });

  /* Shadow under the paws */
  const born = ramp(wake, 0.42, 0.86), gone = ramp(p, 0.955, 0.985), feet = born * (1 - gone);
  if (feet > 0 && water < 0.5) { b.save(); b.translate(X(x + 8), Y((ground(x - 130) + ground(x + 130)) / 2) + 4 * K); b.rotate(Math.atan2(ground(x + 130) - ground(x - 130), 260)); const q = b.createRadialGradient(0, 0, 0, 0, 0, 230 * K); q.addColorStop(0, "rgba(8,16,22,.42)"); q.addColorStop(1, "rgba(8,16,22,0)"); b.scale(1, 0.09); b.globalAlpha = feet; b.fillStyle = q; b.beginPath(); b.arc(0, 0, 230 * K, 0, 6.3); b.fill(); b.restore(); }

  /* A film frame, then a game screen: the world itself changes as it walks through */
  const fx0 = X(FILM[0]), fx1 = X(FILM[1]), gx0 = X(GAME[0]), gx1 = X(GAME[1]);
  if (fx1 > 0 && fx0 < W) {
    const a = Math.max(0, fx0), w = Math.min(W, fx1) - a; b.save(); b.beginPath(); b.rect(a, 0, w, H); b.clip(); b.globalCompositeOperation = "saturation"; b.fillStyle = "#808080"; b.fillRect(a, 0, w, H); b.globalCompositeOperation = "source-over";
    b.fillStyle = "#060606"; b.fillRect(a, 0, w, H * 0.1); b.restore();
    f.save(); f.beginPath(); f.rect(a, 0, w, H); f.clip(); f.fillStyle = "#060606"; f.fillRect(a, H * 0.89, w, H * 0.11); f.fillStyle = "rgba(255,255,255,.34)"; for (let i = 0; i < 3; i++) { const u = fx0 + ((Math.sin(Math.floor(t * 9) * (i + 3.7)) * 999) % 1 + 1) % 1 * (fx1 - fx0); f.fillRect(u, H * 0.1, 1, H * 0.79); }
    f.fillStyle = "#F6F1E2"; f.textAlign = "center"; f.font = `400 ${phone ? 25 : 34}px Newsreader`; f.fillText("Films and series", (fx0 + fx1) / 2, H * 0.89 + H * 0.055 + 10); f.restore();
  }
  if (gx1 > 0 && gx0 < W) {
    const a = Math.max(0, gx0), w = Math.min(W, gx1) - a, z = 7 * K + 1, tw2 = Math.max(1, Math.round(w / z)), th = Math.round(H / z);
    if (tiny.width !== tw2 || tiny.height !== th) { tiny.width = tw2; tiny.height = th; }
    tc.imageSmoothingEnabled = true; tc.drawImage(bk, a * dpr, 0, w * dpr, H * dpr, 0, 0, tw2, th); b.imageSmoothingEnabled = false; b.drawImage(tiny, a, 0, w, H); b.imageSmoothingEnabled = true;
  }

  /* Mist closes one world before the next opens */
  const mist = Math.max(span(x, 1500, 2020, 2120, 2700) * 0.92, span(x, 6400, 6800, 6900, 7300) * 0.86, span(x, 13900, 14260, 14330, 14740) * 0.7), mc = night > 0.4 ? [92, 112, 146] : dusk > 0.5 ? [186, 200, 186] : [222, 232, 226];
  if (mist > 0) for (let i = 0; i < 5; i++) { const u = W * (((i * 0.27 + t * 0.008 - x * 0.0002) % 1.4 + 1.4) % 1.4 - 0.2), v = H * (0.3 + 0.17 * (i % 4)), q = b.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, rgb(mc, mist)); q.addColorStop(0.45, rgb(mc, mist * 0.6)); q.addColorStop(1, rgb(mc, 0)); b.save(); b.translate(u, v); b.scale(W * 0.62, H * 0.46); b.fillStyle = q; b.fillRect(-1, -1, 2, 2); b.restore(); }

  /* ── The leopard ── */
  const tone = (a, j, d, n) => mix(mix(mix(a, j, jungle), d, dusk), n, night), s = S * K * dpr, look = still > 1.4 ? Math.sin(t * 0.6) * 0.045 : 0;
  const sitS = 0.5 * K * dpr, sitX = X(70) * dpr - 1010 * sitS, sitY = Y(ground(70)) * dpr - 566 * sitS + 6 * K;
  const fh = phone ? Math.min(H * 0.42, W * 0.84) : Math.min(H * 0.82, W * 0.5), fs = fh / 860 * dpr;
  cat.render({
    walk: { x: X(x) * dpr, y: (Y(ground(x)) + 5 * K) * dpr, s, face, dist: (face < 0 ? -x : x) / S, look, show: feet, land: u => (ground(x + (u - 900) * S * Math.sign(face)) - ground(x)) / S },
    sit: { x: sitX, y: sitY, s: sitS, show: 1 - ramp(wake, 0.3, 0.72) },
    face: { x: (phone ? W * 0.5 - 500 * fs / dpr : W * 0.97 - 1000 * fs / dpr) * dpr, y: (H * 1.03 - fh + (1 - gone) * 26) * dpr, s: fs, show: gone },
    fx: { mul: tone([1.04, 1.04, 1.05], [0.72, 0.84, 0.66], [0.8, 0.79, 0.74], [0.56, 0.64, 0.8]), add: tone([0.015, 0.02, 0.03], [0.0, 0.012, 0.0], [0.012, 0.008, 0.0], [0.0, 0.008, 0.03]), rim: tone([0.4, 0.42, 0.46], [0.5, 0.62, 0.34], [0.95, 0.66, 0.36], [0.4, 0.5, 0.68]), sun: dusk > 0.5 && night < 0.5 ? [4, -4] : [-3, -5], film: [fx0 * dpr, fx1 * dpr], game: [gx0 * dpr, gx1 * dpr], lake: [-1e5, 1e5, water > 0.02 ? (Y(lakeY) + 7 * K) * dpr : 1e6], done: -0.1 + ramp(x, 7050, 8350) * 0.92 - ramp(x, 8560, 8860), px: dpr * Math.max(0.8, K) },
  }, t);

  /* ── In front ── */
  /* Why? lets go, and becomes the snow that the leopard steps out of */
  if (wake < 1) {
    const cx = X(120), cy = Y(ground(120)) - 150 * K, q = ramp(p, 0.012, 0.03);
    dots.forEach(d => { const e = ramp(wake, d[3] * 0.34, 0.5 + d[3] * 0.5), a = Math.sin(e * Math.PI), swirl = d[4] * 6.28 + e * 5, rad = (60 + d[5] * 260) * K * (0.3 + a * 0.7); const u = lerp(d[0], cx + Math.cos(swirl) * rad * 1.5, e) + a * W * 0.05, v = lerp(d[1] + q * Math.sin(d[4] * 30 + t * 2) * 1.6, cy + Math.sin(swirl) * rad * 0.6, e); f.globalAlpha = 1 - ramp(e, 0.72, 1); f.fillStyle = rgb(mix([24, 32, 42], [255, 255, 255], ramp(e, 0.15, 0.6))); f.beginPath(); f.arc(u, v, d[2] * lerp(1, 0.8 + d[5], e), 0, 6.3); f.fill(); });
    f.globalAlpha = 1;
  }
  if (jungle > 0) strip(f, pics["jungle-front"], H * 0.8, H * 1.09, x * 1.55 * K, ramp(jungle, 0.4, 1));
  const fly = span(x, 5600, 6600, 11000, 12600); if (fly > 0) FLIES.forEach((s, i) => { const u = ((s[0] + Math.sin(t * 0.17 + s[3]) * 0.05 - x * 0.00022 * s[2]) % 1 + 1) % 1 * W, v = (s[1] + Math.sin(t * 0.4 + s[3] * 2) * 0.04) * H; f.globalAlpha = fly * Math.abs(Math.sin(t * 0.7 + s[3])) * 0.8; f.fillStyle = "#FFE7A0"; f.beginPath(); f.arc(u, v, s[2], 0, 6.3); f.fill(); });
  const cold = Math.max(1 - ramp(x, 1700, 2300), night); if (cold > 0) { f.fillStyle = "#fff"; FLAKES.forEach(q => { const v = ((q[1] + t * 0.022 * q[2] + p * 3 * q[2]) % 1) * H, u = ((q[0] + Math.sin(t * 0.3 + q[3]) * 0.014 - x * 0.00016 * q[2]) % 1 + 1) % 1 * W; f.globalAlpha = 0.8 * cold * (night > 0.5 ? 0.55 : 1); f.beginPath(); f.arc(u, v, q[2], 0, 6.3); f.fill(); }); }
  f.globalAlpha = 1;

  says.forEach(({ el, r: [a, c] }) => { const o = ramp(x, a, a + 170) * (1 - ramp(x, c - 170, c)); el.style.opacity = o; el.style.visibility = o > 0.01 ? "visible" : "hidden"; el.style.transform = `translateY(${(1 - ramp(x, a, a + 240)) * 28}px)`; });
  nameEl.style.color = x > 1950 ? "#F6F3EA" : "#15171A"; nameEl.style.opacity = 1 - span(x, 1750, 1920, 1980, 2150); noteEl.style.opacity = near * 0.7;
}

Promise.all([makeLeopard(ct, A + "private/").then(c => { cat = c; }), ...["snow", "moss", "dusk", "train", "peaks-far", "peaks-mid", "peaks-far-night", "peaks-mid-night", "jungle-back", "jungle-mid", "jungle-near", "jungle-front"].map(load), document.fonts.load("700 200px Newsreader"), document.fonts.load("400 100px Newsreader"), document.fonts.load("500 25px 'Hanken Grotesk'")])
  .then(() => { build(); addEventListener("resize", build); gsap.ticker.add(frame); document.body.dataset.ready = "1"; if (location.search.includes("test")) window.sketch = { frame, WORK, Z }; });
