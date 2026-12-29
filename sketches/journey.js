/* Sketch 3, not part of the site yet. One leopard, one path, six still moments.
   s = how many screens have been scrolled. Everything reads from s. */
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { loadLeopard, POSES, walkPose, mixPose, ramp, clamp, lerp } from "./leopard3d/leopard.js";
import { makeWorld, PLACE } from "./leopard3d/world.js";
gsap.registerPlugin(ScrollTrigger);
const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches, lenis = new Lenis({ lerp: quiet ? 1 : 0.09, smoothWheel: !quiet }); lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
const $ = q => document.querySelector(q), TOTAL = 20.7; let small = innerWidth < 760;
$("#walk").style.height = `${(TOTAL + 1) * 100}vh`;
const WORK = [["Prima", "Reads open answers and finds the pattern in them."], ["Voice agents", "They speak, listen and research. More than 45,000 calls so far."], ["Transcripts", "Messy talk, turned into one clear structure."], ["Cohorts", "The right group of people, in 20 seconds instead of 25 minutes."], ["Focus groups", "What a whole room was really saying."]];
const LOVE = ["Films and series", "Games", "Songs", "Training", "Countries", "Cultures"];
const WHEEL = [5.5, 9.0], CYL = [13.6, 17.3];

/* ── Still moments and the walks between them ── */
const PATH = [[0, 0], [2.85, 0], [4.35, 11.9], [9.1, 11.9], [10.2, 21.3], [12.0, 21.3], [13.0, 32.4], [17.3, 41.2], [18.2, 48], [99, 48]];
const ACT = [[0, "sit"], [2.6, "sit"], [2.95, "walk"], [4.2, "walk"], [4.6, "lie"], [8.9, "lie"], [9.25, "walk"], [10.1, "walk"], [10.5, "drink"], [11.75, "drink"], [12.1, "walk"], [17.75, "walk"], [17.8, "sit"], [99, "sit"]];
/* s, angle around, height, distance, look-at x, look-at y, how far right, head turn, head nod */
const CAM = [[0, -58, 5, 4.9, -0.1, 0.62, 0.22, 0.10, 0.04], [1.0, -56, 5, 4.7, -0.1, 0.62, 0.22, 0.15, 0.02], [1.7, -44, 4, 3.7, 0.0, 0.66, 0.215, 0.72, 0], [2.7, -48, 4, 3.8, 0.0, 0.64, 0.215, 0.62, 0], [3.5, -92, 6, 5.0, -0.1, 0.60, 0.12, 0.05, 0], [4.5, -56, 9, 4.0, 0.0, 0.42, 0.215, 0.42, 0.02], [8.9, -40, 8, 3.8, 0.0, 0.42, 0.215, 0.55, 0], [9.6, -98, 6, 5.2, -0.1, 0.6, 0.12, 0, 0], [10.4, -80, 8, 4.3, 0.12, 0.42, 0.20, 0, 0], [11.8, -72, 9, 4.0, 0.12, 0.42, 0.20, 0, 0], [12.6, -66, 5, 4.9, -0.1, 0.60, 0.225, 0.15, 0], [15.4, -88, 5, 5.0, -0.1, 0.60, 0.225, 0.05, 0.02], [17.3, -64, 5, 4.9, -0.1, 0.60, 0.225, 0.2, 0], [17.85, -60, 4, 4.3, -0.05, 0.64, 0.22, 0.2, 0.12], [19.3, -52, 4, 4.0, -0.02, 0.64, 0.215, 0.3, 0.10], [19.9, -28, 3, 3.3, 0.10, 0.70, 0.20, 0.44, -0.02], [99, -26, 3, 3.2, 0.10, 0.70, 0.20, 0.42, -0.02]];
const C = h => new THREE.Color(h), K3 = (r, g, b) => new THREE.Color(r, g, b);
const MOOD = {
  dawn: { a: C("#A9BBC7"), b: C("#E8ECEB"), glow: K3(0.30, 0.24, 0.17), fog: C("#DFE6E8"), key: K3(1.0, 0.92, 0.82), sky: K3(0.42, 0.48, 0.56), dir: [0.55, 0.62, -0.60], f: [9, 60], ink: "#15191C", dot: "#1B2227" },
  jungle: { a: C("#14282A"), b: C("#7E9F8C"), glow: K3(0.20, 0.26, 0.10), fog: C("#4C6B5E"), key: K3(1.12, 1.06, 0.80), sky: K3(0.21, 0.26, 0.24), dir: [0.55, 0.85, -0.35], f: [4.5, 15], ink: "#F3F0E7", dot: "#F0E9C6" },
  lake: { a: C("#93ACB0"), b: C("#F0DEC2"), glow: K3(0.42, 0.24, 0.08), fog: C("#D9D3C2"), key: K3(1.1, 0.86, 0.62), sky: K3(0.36, 0.42, 0.46), dir: [0.75, 0.45, -0.50], f: [8, 30], ink: "#15191C", dot: "#20302F" },
  plain: { a: C("#35384C"), b: C("#D98F5C"), glow: K3(0.55, 0.22, 0.05), fog: C("#A0705A"), key: K3(1.25, 0.72, 0.40), sky: K3(0.26, 0.25, 0.33), dir: [0.80, 0.38, -0.45], f: [6, 26], ink: "#F3F0E7", dot: "#FFE9C2" },
  night: { a: C("#080D18"), b: C("#2F4160"), glow: K3(0.05, 0.08, 0.14), fog: C("#22304A"), key: K3(0.50, 0.64, 0.95), sky: K3(0.13, 0.17, 0.28), dir: [0.45, 0.75, -0.55], f: [7, 44], ink: "#F3F0E7", dot: "#E9EEF8" },
};
const WHEN = [[0, "dawn"], [3.0, "dawn"], [3.9, "jungle"], [9.2, "jungle"], [10.0, "lake"], [12.0, "lake"], [12.9, "plain"], [17.1, "plain"], [17.9, "night"], [99, "night"]];
const seg = (T, s) => { let i = 0; while (i < T.length - 2 && s > T[i + 1][0]) i++; return [T[i], T[i + 1], clamp((s - T[i][0]) / (T[i + 1][0] - T[i][0]))]; };

/* ── Stage ── */
const cv = $("#gl"), R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" }); R.autoClear = false;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(27, 1, 0.1, 160), flip = new THREE.PerspectiveCamera(), over = new THREE.Scene(), flat = new THREE.OrthographicCamera(0, 1, 0, 1, -1, 1);
flip.matrixAutoUpdate = flip.matrixWorldAutoUpdate = false;
const L = await loadLeopard("./leopard3d/", { hairs: small ? 0.42 : 1 }); scene.add(L.group);
{ const h = L.home.array; for (let i = 0; i < h.length; i += 3) { const a = Math.random() * 6.28, r = 0.6 + Math.random() * 2.6; h[i] = Math.cos(a) * r; h[i + 1] = 0.1 + Math.random() * 2.2; h[i + 2] = Math.sin(a) * r * 0.8; } }
const A = makeWorld(scene, L.uni, small), sh = new THREE.WebGLRenderTarget(512, 512), rt = new THREE.WebGLRenderTarget(4, 4, { samples: 2, type: THREE.HalfFloatType }); A.W.shadow.value = sh.texture; A.W.mirror.value = rt.texture;
const shade = new THREE.Mesh(L.skin.geometry, new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthTest: false, uniforms: { bones: L.uni.bones, keyDir: L.uni.keyDir, D: A.W.D }, vertexShader: L.skin.material.vertexShader.replace(/varying[^;]*;/g, "").replace(/attribute vec4 ma;/, "uniform vec3 keyDir;uniform float D;").replace(/void main\(\)\{[\s\S]*$/, "void main(){vec4 w=modelMatrix*(skin()*vec4(position/16000.,1.));vec3 k=normalize(keyDir*vec3(1.,1.6,1.));vec2 p=w.xz-k.xz/k.y*w.y;gl_Position=vec4((p.x-D)/2.,p.y/2.,0.,1.);}"), fragmentShader: "void main(){gl_FragColor=vec4(1.);}" })), shadeScene = new THREE.Scene(); shade.frustumCulled = false; shadeScene.add(shade);

/* ── The dots of Why? ── */
const N = small ? 2600 : 4600, dotG = new THREE.BufferGeometry(), dp = new Float32Array(N * 3), da = new Float32Array(N * 2), rn = Array.from({ length: N }, () => [Math.random(), Math.random(), Math.random(), Math.random()]);
dotG.setAttribute("position", new THREE.BufferAttribute(dp, 3)); dotG.setAttribute("a", new THREE.BufferAttribute(da, 2));
const dotM = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { col: { value: new THREE.Color() }, dpr: { value: 1 } }, vertexShader: "attribute vec2 a;uniform float dpr;varying float o;void main(){o=a.y;gl_Position=projectionMatrix*vec4(position.xy,0.,1.);gl_PointSize=a.x*dpr*2.+1.;}", fragmentShader: "uniform vec3 col;varying float o;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(col,o*(1.-smoothstep(.38,.5,d)));\n#include <colorspace_fragment>\n}" });
const dots = new THREE.Points(dotG, dotM); dots.frustumCulled = false; over.add(dots);
/* A soft shade behind the words, under the dots */
const veil = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { c: { value: new THREE.Color() }, o: { value: 0 }, tall: { value: small ? 1 : 0 } }, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: "uniform vec3 c;uniform float o,tall;varying vec2 u;void main(){float k=mix(u.x,1.-u.y,tall);gl_FragColor=vec4(c,o*.72*(1.-smoothstep(.05,.58,k)));\n#include <colorspace_fragment>\n}" }), veilM = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), veil); veilM.frustumCulled = false; veilM.renderOrder = -1; over.add(veilM);
let W = 1, H = 1, edge = 28, shape = {}, wr = {}, mir = {}, lov = {};
/* Turn anything drawn on a canvas into N evenly spaced dots */
function sample(w, h, paint, keep = 1) {
  const o = document.createElement("canvas"); o.width = Math.ceil(w); o.height = Math.ceil(h); const c = o.getContext("2d", { willReadFrequently: true }); paint(c); const d = c.getImageData(0, 0, o.width, o.height).data, take = g => { const p = []; for (let y = g / 2, r = 0; y < o.height; y += g * 0.866, r++) for (let x = r % 2 ? g / 2 : 0; x < o.width; x += g) if (d[(Math.floor(y) * o.width + Math.floor(x)) * 4 + 3] > 120) p.push([x, y]); return p; };
  let g = 2, p = take(g); while (p.length > N * keep) { g *= 1.04; p = take(g); } let q = 3; for (let i = p.length - 1; i > 0; i--) { q = (q * 16807) % 2147483647; const j = q % (i + 1); [p[i], p[j]] = [p[j], p[i]]; } return { p, r: g * 0.40 };
}
const still = (sm, x, y) => i => { const q = sm.p[i % sm.p.length]; return [x + q[0], y + q[1], i < sm.p.length ? sm.r : 0, i < sm.p.length ? 1 : 0]; };
const ICON = [
  c => { c.fillRect(60, 150, 280, 180); c.save(); c.translate(60, 140); c.rotate(-0.24); c.fillRect(0, -44, 284, 44); c.globalCompositeOperation = "destination-out"; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(18 + i * 58, 2); c.lineTo(44 + i * 58, 2); c.lineTo(66 + i * 58, -46); c.lineTo(40 + i * 58, -46); c.fill(); } c.restore(); c.globalCompositeOperation = "destination-out"; c.beginPath(); c.moveTo(172, 196); c.lineTo(236, 238); c.lineTo(172, 280); c.fill(); },
  c => { c.beginPath(); c.roundRect(48, 120, 304, 150, 75); c.fill(); c.beginPath(); c.arc(98, 236, 62, 0, 7); c.arc(302, 236, 62, 0, 7); c.fill(); c.globalCompositeOperation = "destination-out"; c.beginPath(); c.arc(200, 316, 74, 0, 7); c.fill(); c.fillRect(100, 184, 60, 19); c.fillRect(120.5, 163.5, 19, 60); [[272, 168], [300, 194], [244, 194], [272, 220]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 11, 0, 7); c.fill(); }); },
  c => { for (let i = 0; i < 17; i++) { const h = 40 + 230 * Math.abs(Math.sin(i * 0.62 + 0.4)) * (0.45 + 0.55 * Math.sin((i + 0.5) / 17 * Math.PI)); c.beginPath(); c.roundRect(34 + i * 20, 200 - h / 2, 11, h, 5); c.fill(); } },
  c => { c.fillRect(120, 188, 160, 24); [[84, 150], [56, 110]].forEach(([x, h]) => { c.beginPath(); c.roundRect(x, 200 - h * 0.75, 25, h * 1.5, 8); c.fill(); c.beginPath(); c.roundRect(400 - x - 25, 200 - h * 0.75, 25, h * 1.5, 8); c.fill(); }); c.fillRect(34, 188, 22, 24); c.fillRect(344, 188, 22, 24); },
  c => { c.lineWidth = 13; c.beginPath(); c.arc(200, 200, 142, 0, 7); c.stroke(); [50, 104].forEach(w => { c.beginPath(); c.ellipse(200, 200, w, 142, 0, 0, 7); c.stroke(); }); [-72, 0, 72].forEach(y => { const w = Math.sqrt(142 * 142 - y * y); c.beginPath(); c.moveTo(200 - w, 200 + y); c.lineTo(200 + w, 200 + y); c.stroke(); }); },
  c => { const arch = (w, top, bot) => { c.beginPath(); c.moveTo(200 - w, bot); c.lineTo(200 - w, top + 80); c.bezierCurveTo(200 - w, top + 40, 200 - w * 0.55, top + 46, 200 - w * 0.5, top + 26); c.bezierCurveTo(200 - w * 0.2, top + 28, 200 - w * 0.06, top + 14, 200, top - 12); c.bezierCurveTo(200 + w * 0.06, top + 14, 200 + w * 0.2, top + 28, 200 + w * 0.5, top + 26); c.bezierCurveTo(200 + w * 0.55, top + 46, 200 + w, top + 40, 200 + w, top + 80); c.lineTo(200 + w, bot); }; arch(140, 78, 342); c.fill(); c.globalCompositeOperation = "destination-out"; arch(112, 108, 343); c.fill(); c.globalCompositeOperation = "source-over"; arch(84, 140, 342); c.fill(); c.globalCompositeOperation = "destination-out"; arch(58, 172, 343); c.fill(); c.globalCompositeOperation = "source-over"; c.fillRect(44, 330, 312, 18); },
];
function build() {
  W = cv.clientWidth; H = cv.clientHeight; const dpr = Math.min(devicePixelRatio || 1, build.max || (small ? 1.6 : 1.5)); R.setPixelRatio(dpr); R.setSize(W, H, false); rt.setSize(Math.round(W * dpr * 0.6), Math.round(H * dpr * 0.6)); cam.aspect = W / H; small = W < 760; veil.uniforms.tall.value = small ? 1 : 0; flat.right = W; flat.bottom = 0; flat.top = 0; flat.bottom = H; flat.updateProjectionMatrix(); dotM.uniforms.dpr.value = dpr; edge = Math.max(W * 0.06, small ? 24 : 28);
  const font = z => `700 ${z}px Newsreader`, probe = document.createElement("canvas").getContext("2d"); probe.font = font(100); const ww = probe.measureText("Why?").width / 100;
  { const z = small ? (W - 48) / ww : Math.min(W * 0.43 / ww, H * 0.52), sm = sample(ww * z + 12, z * 1.4, c => { c.font = font(z); c.fillText("Why?", 4, z); }); shape.why = still(sm, edge - z * 0.02, (small ? H * 0.27 : H * 0.47) - z * 0.72); }
  /* wheel */
  wr.R = small ? H * 0.42 : H * 0.80; wr.cx = edge - wr.R + (small ? 6 : 10); wr.cy = small ? H * 0.27 : H * 0.48; wr.step = small ? 10 : 9.2;
  /* mirror: the reflection is dots, on the same baseline as the real word */
  const mw = $("#mirror .w"), fs = parseFloat(getComputedStyle(mw).fontSize); mir.base = small ? H * 0.25 : H * 0.50; mir.fs = fs; mw.style.top = `${mir.base - fs * 0.80}px`; const mp = $("#mirror p"); mp.style.top = `${mir.base + fs * (small ? 0.86 : 0.92)}px`;
  probe.font = `400 ${fs}px Newsreader`; probe.letterSpacing = `${-0.022 * fs}px`; const mww = probe.measureText("Mirror").width; const ms = sample(mww + 20, fs, c => { c.font = `400 ${fs}px Newsreader`; c.letterSpacing = `${-0.022 * fs}px`; c.fillText("Mirror", 2, fs * 0.80); }, 0.8);
  shape.mirror = (i, t) => { const q = ms.p[i % ms.p.length]; if (i >= ms.p.length) return [edge + rn[i][0] * mww, mir.base + rn[i][1] * fs, 0, 0]; const dy = (fs * 0.80 - q[1]) * 0.86, k = clamp(dy / (fs * 0.72)); return [edge - 2 + q[0] + Math.sin(dy * 0.13 - t * 2.1) * (1 + k * 6) + (rn[i][0] - 0.5) * k * 7, mir.base + dy + fs * 0.035, ms.r * (1 - k * 0.35), (1 - k * 0.55) * (rn[i][3] < 0.12 + k * 0.34 ? 0.12 : 1)]; };
  /* things I love */
  const z = small ? Math.min(W * 0.62, H * 0.27) : Math.min(W * 0.33, H * 0.52), ix = small ? edge - z * 0.06 : edge - z * 0.08, iy = small ? H * 0.115 : H * 0.17; ICON.forEach((paint, k) => { const sm = sample(z, z, c => { c.scale(z / 400, z / 400); paint(c); }, 0.62); const st = still(sm, ix, iy); shape["i" + k] = (i, t) => { const q = st(i); if (k === 2) q[1] = iy + z / 2 + (q[1] - iy - z / 2) * (0.62 + 0.38 * Math.sin(t * 3.1 + Math.floor((q[0] - ix) / z * 20) * 1.3)); if (k === 4) q[0] += Math.sin(t * 0.7 + (q[1] - iy) * 0.02) * 1.5; return q; }; });
  lov.line = small ? 44 : clamp(W * 0.044, 34, 74);
}
/* Shapes that never sit still */
const mod = (a, n) => ((a % n) + n) % n; let world = 0, turn = 0;
shape.snow = (i, t) => { const r = rn[i], z = 0.35 + r[2] * r[2] * 1.9; return [mod(r[0] * W * 1.2 + Math.sin(t * 0.5 + r[3] * 9) * 18 * z + world * 95 * z, W * 1.2) - W * 0.1, mod(r[1] * H * 1.1 + t * 26 * z, H * 1.1) - H * 0.05, z * 1.25, i % 5 ? 0.0 : 0.9]; };
shape.flies = (i, t) => { const r = rn[i]; return [mod(r[0] * W * 1.2 + Math.sin(t * 0.4 + r[3] * 9) * 40 + world * 60 * (0.4 + r[2]), W * 1.2) - W * 0.1, H * (0.12 + 0.72 * r[1]) + Math.sin(t * 0.7 + r[0] * 20) * 18, 0.9 + r[2] * 1.4, i % 16 ? 0 : 0.25 + 0.7 * Math.abs(Math.sin(t * 0.9 + r[3] * 12))]; };
shape.wheel = i => { const r = rn[i], ring = i % 10 < 6 ? 0 : i % 10 < 9 ? 1 : 2, st = wr.step * Math.PI / 180; let a, rad, al = 1; if (ring === 0) { a = (r[0] - 0.5) * 2.4; rad = wr.R - 3; } else if (ring === 1) { const k = Math.floor(r[0] * 90) - 45; a = mod(k * st / 5 - turn * st + 1.2, 2.4) - 1.2; const big = mod(k, 5) === 0; rad = wr.R - 9 - r[1] * (big ? 26 : 9); } else { a = (r[0] - 0.5) * 2.4; rad = wr.R - 46 - r[1] * r[1] * 150; al = 0.28; } return [wr.cx + Math.cos(a) * rad, wr.cy + Math.sin(a) * rad, ring === 0 ? 1.15 : 0.95, al * (1 - ramp(Math.abs(a), 0.55, 1.0))]; };
shape.stars = (i, t) => { const r = rn[i]; return [r[0] * W, r[1] ** 1.35 * H * 0.62, 0.45 + r[2] ** 6 * 1.7, i % 7 ? 0 : 0.25 + 0.75 * Math.abs(Math.sin(t * 0.35 + r[3] * 15))]; };
const c0 = CYL[0], cn = (CYL[1] - CYL[0]) / 6;
const FLOW = [[0, "why"], [0.75, "why"], [1.75, "snow"], [4.7, "snow"], [5.6, "wheel"], [9.0, "wheel"], [9.6, "flies"], [10.1, "flies"], [10.95, "mirror"], [11.85, "mirror"], [12.5, "flies"], [c0 - 0.25, "flies"], [c0 + 0.12, "i0"], ...[1, 2, 3, 4, 5].flatMap(k => [[c0 + cn * k - 0.13, "i" + (k - 1)], [c0 + cn * k + 0.13, "i" + k]]), [CYL[1] - 0.05, "i5"], [18.3, "stars"], [99, "stars"]];

/* ── Words ── */
const wheelEl = $("#wheel"), names = WORK.map(([n, d]) => { const a = document.createElement("h3"), b = document.createElement("p"); a.className = "n serif"; a.textContent = n; b.className = "d"; b.textContent = d; wheelEl.append(a, b); return [a, b]; });
const cyl = $("#love .c"), loves = LOVE.map(w => { const e = document.createElement("span"); e.className = "serif"; e.textContent = w; cyl.append(e); return e; });
const says = [...document.querySelectorAll(".say")].map(el => ({ el, r: el.dataset.at.split(" ").map(Number) }));
const show = (el, o) => { el.style.opacity = o; el.style.visibility = o > 0.004 ? "visible" : "hidden"; };
const rest = v => { const b = Math.floor(v), f = v - b; return b + ramp(f, 0.30, 0.70); };
function words(s) {
  says.forEach(({ el, r: [a, b] }) => { const i = ramp(s, a, a + 0.26), o = ramp(s, b - 0.22, b); show(el, i * (1 - o)); el.style.transform = `translateY(${(1 - i) * 46 - o * 46}px)`; });
  const wo = ramp(s, WHEEL[0] - 0.15, WHEEL[0] + 0.15) * (1 - ramp(s, WHEEL[1] - 0.12, WHEEL[1] + 0.12)); show(wheelEl, wo); turn = clamp(rest(clamp((s - WHEEL[0]) / (WHEEL[1] - WHEEL[0])) * 5 - 0.5), 0, 4);
  if (wo > 0) names.forEach(([a, b], i) => { const off = i - turn, n = Math.max(0, 1 - Math.abs(off)), an = (off * wr.step + Math.sign(off) * Math.min(1, Math.abs(off)) * (off > 0 ? (small ? 9 : 7.5) : 1)) * Math.PI / 180, x = wr.cx + (wr.R + 26) * Math.cos(an), y = wr.cy + (wr.R + 26) * Math.sin(an); a.style.transform = `translate(${x}px,${y}px) translateY(-50%) rotate(${an}rad) scale(${0.62 + n * 0.38})`; a.style.opacity = lerp(Math.max(0, 0.62 - Math.abs(off) * 0.10), 1, n) * ramp(y, 64, 120); b.style.transform = `translate(${wr.cx + wr.R + 26}px,${wr.cy + (small ? 30 : clamp(W * 0.042, 32, 70) * 0.62 + 14) + off * 40}px)`; b.style.opacity = ramp(n, 0.55, 1); });
  /* Mirror: the word and its reflection slide in from opposite sides and lock */
  const m = ramp(s, 10.15, 10.95), mo = 1 - ramp(s, 11.72, 11.95); show($("#mirror"), ramp(s, 10.15, 10.4) * mo); $("#mirror .w").style.transform = `translateX(${-(1 - m) * 46}vw) skewX(${-(1 - m) * 20}deg)`; const mp = ramp(s, 10.9, 11.15); $("#mirror p").style.opacity = mp; $("#mirror p").style.transform = `translateY(${(1 - mp) * 24}px)`;
  const lo = ramp(s, CYL[0] - 0.12, CYL[0] + 0.12) * (1 - ramp(s, CYL[1] - 0.12, CYL[1] + 0.1)); show($("#love"), lo);
  if (lo > 0) { const pos = clamp(rest((s - CYL[0]) / cn - 0.0 - 0.5 + 0.0), 0, 5), st = 34, r = lov.line / 2 / Math.tan(st * Math.PI / 360) * 1.12; loves.forEach((e, i) => { const a = (i - pos) * st, c = Math.cos(a * Math.PI / 180); e.style.visibility = Math.abs(a) < 86 ? "visible" : "hidden"; e.style.transform = `translateY(-50%) perspective(900px) translateZ(${-r}px) rotateX(${-a}deg) translateZ(${r}px)`; e.style.opacity = 0.05 + 0.95 * Math.max(0, c) ** 7; }); }
}

/* ── Every frame ── */
const S = { s: 0, form: 0 }; let D = 0, face = 1, last = 0, calm = 0, blink = 3; const mouse = { x: 0, y: 0 }, mx = { x: 0, y: 0 }, col = new THREE.Color(), tmp = new THREE.Color(), dirV = new THREE.Vector3(), scaleY = new THREE.Matrix4().makeScale(1, -1, 1);
addEventListener("pointermove", e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; });
const singles = () => [L.skin.material, A.trees.material, A.peaks.material, ...L.eyes.map(e => e.material)];
function frame(t, dt = 16.7) {
  const s = S.s, k = 1 - Math.exp(-dt / 90), P0 = seg(PATH, s), goal = lerp(P0[0][1], P0[1][1], P0[2]); D += (goal - D) * (window.__snap ? 1 : k); const v = D - last; last = D; world = D;
  mx.x += (mouse.x - mx.x) * 0.05; mx.y += (mouse.y - mx.y) * 0.05;

  /* Light and air */
  const [ma, mb, mk] = seg(WHEN, s), m0 = MOOD[ma[1]], m1 = MOOD[mb[1]], e = ramp(mk, 0, 1), U = A.W, mc = (o, n) => o.value.copy(m0[n]).lerp(m1[n], e); mc(U.skyA, "a"); mc(U.skyB, "b"); mc(U.glow, "glow"); mc(U.fogC, "fog"); mc(U.key, "key"); mc(U.sky, "sky");
  U.keyDir.value.set(...m0.dir).lerp(dirV.set(...m1.dir), e).normalize(); U.fog.value.set(lerp(m0.f[0], m1.f[0], e), lerp(m0.f[1], m1.f[1], e)); L.uni.rim.value.copy(U.key.value).multiplyScalar(0.34); U.D.value = D;
  const ink = mk < 0.5 ? m0.ink : m1.ink; if (document.body.dataset.ink !== ink) { document.body.dataset.ink = ink; document.body.style.color = ink; }
  col.set(m0.dot).lerp(tmp.set(m1.dot), e); if (s < 4) col.lerp(tmp.set("#FFFFFF"), ramp(s, 0.95, 1.6) * (1 - ramp(s, 3.2, 4))); L.uni.dust.value.copy(col);
  const pk = Math.max(1 - ramp(s, 3.05, 3.7), ramp(s, 17.5, 18.1), ramp(s, 9.7, 10.3) * (1 - ramp(s, 12.6, 13.3)) * 0.55); A.peaks.visible = pk > 0.01; A.peaks.material.uniforms.peaks.value = pk; A.peaks.position.set(D + 8, s > 9 && s < 17.4 ? 4.6 : 0, s > 9 && s < 17.4 ? 14 : 0);
  A.trees.visible = D < 30; A.ground.position.x = Math.round(D / 0.2133) * 0.2133; veil.uniforms.o.value = Math.max(ramp(s, 3.9, 4.6) * (1 - ramp(s, 9.0, 9.7)), ramp(s, 12.4, 13)); veil.uniforms.c.value.set(s < 11 ? "#081612" : s < 17.6 ? "#2C161A" : "#060B18"); A.water.visible = D > 11.9 && D < 44;

  /* The leopard */
  const wk = mixPose(walkPose(face >= 0 ? D : -D), POSES.stand, 0), P = n => n === "walk" ? wk : POSES[n], [aa, ab, ak] = seg(ACT, s), pose = mixPose(P(aa[1]), P(ab[1]), ramp(ak, 0, 1)), walking = aa[1] === "walk" && ab[1] === "walk";
  calm = Math.abs(v) < 0.0006 ? calm + dt : 0; if (walking && calm < 700) { if (v < -0.004) face = Math.max(-1, face - dt / 420); else if (v > 0.004) face = Math.min(1, face + dt / 420); } else face = Math.min(1, face + dt / 420);
  if (walking) { const q = ramp(calm, 500, 1500); if (q > 0) Object.assign(pose, mixPose(pose, POSES.stand, q)); }
  const [ca, cb, ck] = seg(CAM, s), c = ca.map((x, i) => lerp(x, cb[i], ramp(ck, 0, 1))), drinking = ramp(s, 10.35, 10.6) * (1 - ramp(s, 11.7, 11.85)), lap = Math.sin(t * 7.2) * 0.018 * drinking * ramp(Math.sin(t * 0.55), -0.6, -0.2);
  L.group.position.set(D, 0, 0); L.group.rotation.y = (1 - face) * Math.PI / 2; if (face < 1) { const q = L.group.rotation.y; L.group.position.x += -0.28 + 0.28 * Math.cos(q); L.group.position.z += -0.28 * Math.sin(q); }
  L.pose(pose, { t, yaw: c[7] + mx.x * -0.10 * (1 - drinking) + (s > 5.5 && s < 9 ? Math.sin(turn * 3.1) * 0.10 : 0), nod: c[8] + lap - mx.y * 0.05 * (1 - drinking) });
  L.uni.form.value = Math.min(S.form, 1 - 1.02 * ramp(s, 17.42, 17.76) * (1 - ramp(s, 17.84, 18.3))); L.face.visible = L.uni.form.value > 0.86; L.group.updateMatrixWorld(true);
  if (t > blink) blink = t + 2.5 + Math.random() * 4; const bl = clamp(1 - Math.abs(blink - t - 0.12) / 0.09) + drinking * 0.35; L.eyes.forEach(x => { x.material.uniforms.lid.value = bl; x.material.uniforms.glow.value = lerp(1, 1.25, ramp(s, 17.8, 18.3)) * (s > 3.6 && s < 9.4 ? 0.8 : 1); });
  U.lap.value = drinking * 0.9 + ramp(D, 21.6, 22.6) * (1 - ramp(D, 30, 31)) * 0.5; U.muzzle.value.copy(L.muzzle()).add(L.group.position); if (D > 21.3) U.muzzle.value.set(D, 0, 0);

  /* Camera */
  const az = (90 - c[1] - mx.x * 2) * Math.PI / 180, el = (c[2] + mx.y * 1.2) * Math.PI / 180, far = c[3] * (small ? 1.62 : Math.max(1, 1.6 / (W / H))); cam.position.set(D + c[4] - 0.12 + Math.sin(az) * Math.cos(el) * far, c[5] + Math.sin(el) * far, Math.cos(az) * Math.cos(el) * far); cam.lookAt(D + c[4] - 0.12, c[5], 0);
  if (small) cam.setViewOffset(W, H, -W * (s > 19.3 ? lerp(0.16, 0.06, ramp(s, 19.3, 19.9)) : 0.16), -H * 0.235, W, H); else cam.setViewOffset(W, H, -W * c[6], -H * 0.045, W, H); cam.updateMatrixWorld(); U.sun.value.set(s < 10 ? 0.24 : 0.16, small ? 0.40 : 0.47);

  /* Draw: shadow, reflection, world, dots */
  shade.matrixAutoUpdate = false; shade.matrix.copy(L.group.matrixWorld); shade.matrixWorldNeedsUpdate = true; R.setRenderTarget(sh); R.setClearColor(0, 1); R.clear(); if (L.uni.form.value > 0.5) R.render(shadeScene, flat);
  if (A.water.visible && D > 13) { flip.projectionMatrix.copy(cam.projectionMatrix); flip.projectionMatrixInverse.copy(cam.projectionMatrixInverse); flip.matrixWorld.multiplyMatrices(scaleY, cam.matrixWorld); flip.matrixWorldInverse.copy(cam.matrixWorldInverse).multiply(scaleY); const M = singles(), n = L.fur.geometry.instanceCount; M.forEach(x => x.side = THREE.BackSide); A.ground.visible = A.water.visible = false; L.fur.geometry.instanceCount = Math.floor(n * 0.5); U.res.value.set(rt.width, rt.height); R.setRenderTarget(rt); R.clear(); R.render(scene, flip); M.forEach(x => x.side = THREE.FrontSide); A.ground.visible = A.water.visible = true; L.fur.geometry.instanceCount = n; }
  R.setRenderTarget(null); R.getDrawingBufferSize(size2); U.res.value.copy(size2); R.clear(); R.render(scene, cam);
  words(s);
  const [fa, fb, fk] = seg(FLOW, s), f0 = shape[fa[1]], f1 = shape[fb[1]], same = fa[1] === fb[1];
  for (let i = 0; i < N; i++) { const a = f0(i, t); let x = a[0], y = a[1], r = a[2], o = a[3]; if (!same) { const b = f1(i, t), d = rn[i][3] * 0.42, q = ramp(fk, d, d + 0.58), w = Math.sin(q * Math.PI); x = lerp(x, b[0], q) + Math.sin(rn[i][0] * 21 + q * 3) * w * W * 0.055; y = lerp(y, b[1], q) + Math.cos(rn[i][1] * 21 + q * 3) * w * H * 0.09 - w * 14; r = lerp(r, b[2], q); o = lerp(o, b[3], q); r = Math.max(r, w * 0.9); o = Math.max(o, w * 0.5 * Math.max(a[3], b[3])); } if (fa[1] === "why" && same) y += Math.sin(t * 1.4 + x * 0.013) * 2.2; dp[i * 3] = x; dp[i * 3 + 1] = y; da[i * 2] = r; da[i * 2 + 1] = o * S.form; }
  dotG.attributes.position.needsUpdate = dotG.attributes.a.needsUpdate = true;  dotM.uniforms.col.value.copy(col); R.clearDepth(); R.render(over, flat);
}
const size2 = new THREE.Vector2();
await Promise.all(["700 200px Newsreader", "400 100px Newsreader", "500 20px 'Hanken Grotesk'"].map(x => document.fonts.load(x))); build(); addEventListener("resize", build);
gsap.to(S, { s: TOTAL, ease: "none", scrollTrigger: { trigger: "#walk", start: "top top", end: "bottom bottom", scrub: 0.6 } });
document.body.classList.add("ready"); if (scrollY < 40 && !quiet) gsap.to(S, { form: 1, duration: 3, ease: "power1.inOut", delay: 0.15 }); else S.form = 1;
if (location.search.includes("test")) { window.J = { S, frame, L, A, R, cam, TOTAL }; } /* Slow machine: draw fewer pixels first, then fewer hairs */
let slow = 0, step = 0; const ease = dt => { slow = slow * 0.97 + (dt > 42 && dt < 250 ? 1 : 0) * 0.03; if (slow > 0.75 && step < 2) { step++; slow = 0; if (step === 1) { build.max = 1; build(); } else L.fur.geometry.instanceCount = Math.floor(L.fur.geometry.instanceCount * 0.6); } };
gsap.ticker.add((t, dt) => { ease(dt); if (!window.__hold) frame(quiet ? 2 : t, Math.min(dt, 60)); }); document.body.dataset.ready = "1";
