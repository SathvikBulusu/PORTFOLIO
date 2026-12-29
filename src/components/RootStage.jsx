/* src/components/RootStage.jsx — the one canvas behind the front page.
   1. WHY? gathers out of dots, and roots grow down from the letters
   2. Scrolling follows the roots underground, where many strands become one
   3. The dots of the word run down the roots and settle as the gem at the end
   Everything is placed in page coordinates (y = 0 is the top of the section),
   so it stays lined up with the text, which is ordinary HTML on top.
   The canvas is decorative. */

import { useEffect, useRef } from "react";
import { clamp01, ramp } from "./scroll";

const INK = [10, 10, 11], PAPER = [249, 249, 247], GOLD = [251, 235, 154];
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;
const lerp = (a, b, t) => a + (b - a) * t;

/* word, active: what to draw and when to start.
   section: ref to the tall section. It holds [data-side] blocks (the roots
   swing to the other side of each) and one [data-gem] block (where they end). */
export default function RootStage({ word, section, active }) {
  const ref = useRef(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext("2d");
    let W = 0, H = 0, raf = 0, visible = true, dead = false, born = 0;
    let dots = [], dotR = 3, strands = [], twigs = [], path = [], base = 0, gemR = 2, wordW = 0, gem = null;
    const mouse = { x: -9999, y: -9999 };

    /* Middle of the bundle at a given depth */
    const centre = y => {
      let i = 1;
      while (i < path.length - 1 && path[i].y < y) i++;
      const a = path[i - 1], b = path[i];
      return lerp(a.x, b.x, ramp(y, a.y, b.y));
    };
    const strandX = (s, y) => {
      const t = clamp01((y - base) / (gem.top - base));
      const wide = lerp(wordW * 0.5, Math.min(W * 0.13, 150), ramp(y, base, base + H * 0.75)) * (1 - ramp(t, 0.3, 1));
      const sway = Math.sin(y * s.f + s.c) * 0.2 + Math.sin(y * s.f * 2.3 + s.c * 2) * 0.08;
      let x = centre(y) + (s.o + sway * ramp(y, base, base + H * 0.3)) * wide;
      const dx = x - mouse.x, dy = y - mouse.y, q = dx * dx + dy * dy;
      if (q < 12100) x += Math.sign(dx || 1) * (1 - Math.sqrt(q) / 110) ** 2 * 34;
      return x;
    };

    const build = () => {
      const r = canvas.getBoundingClientRect(), host = section.current;
      if (!r.width || !host) return;
      const phone = r.width < 640, dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.round(r.width); H = r.height;
      canvas.width = W * dpr; canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      /* Where the text blocks sit decides where the roots go */
      const top = host.getBoundingClientRect().top, at = el => { const b = el.getBoundingClientRect(); return { y: b.top - top, h: b.height }; };
      const g = at(host.querySelector("[data-gem]"));
      const size = Math.min(g.h, W * 0.7);
      gem = { x: W / 2, y: g.y + g.h / 2, h: size, w: size * 0.62, top: g.y + g.h / 2 - size / 2 };
      const far = phone ? 0.4 : 0.25;
      path = [{ x: W / 2, y: 0 }, { x: W / 2, y: H * 0.72 },
        ...[...host.querySelectorAll("[data-side]")].map(el => { const b = at(el); return { x: W * (el.dataset.side === "left" ? 0.5 + far : 0.5 - far), y: b.y + b.h / 2 }; }),
        { x: W / 2, y: gem.top }];

      /* The word, sampled into dots */
      ctx.font = "600 100px Array, monospace";
      const per = ctx.measureText(word).width / 100;
      wordW = Math.min(W * (phone ? 0.88 : 0.72), (H * 0.5) * per, 1150);
      const font = wordW / per, h = font * 1.2, gap = Math.max(4, wordW / 120), midY = H * 0.41;
      dotR = gap * 0.4;
      const off = document.createElement("canvas"); off.width = Math.ceil(wordW + 4); off.height = Math.ceil(h);
      const o = off.getContext("2d", { willReadFrequently: true });
      o.font = `600 ${font}px Array, monospace`; o.textBaseline = "middle"; o.fillText(word, 0, h / 2);
      const d = o.getImageData(0, 0, off.width, off.height).data, homes = [];
      for (let y = gap / 2; y < off.height; y += gap) for (let x = gap / 2; x < off.width; x += gap)
        if (d[(Math.floor(y) * off.width + Math.floor(x)) * 4 + 3] > 110) homes.push([x, y]);

      /* Roots grow only from the feet of the letters, where the lowest dots are */
      const low = Math.max(...homes.map(q => q[1])), feet = homes.filter(q => q[1] === low).map(q => q[0]);
      base = midY - h / 2 + low;
      const n = phone ? 16 : 28;
      strands = Array.from({ length: n }, (_, i) => ({
        o: feet[Math.floor((i + 0.5) / n * feet.length)] / wordW * 2 - 1, f: 0.003 + Math.random() * 0.004, c: Math.random() * 6.28, lag: Math.random() * 0.2,
      }));
      twigs = Array.from({ length: phone ? 46 : 90 }, () => ({
        s: strands[Math.floor(Math.random() * n)], y: lerp(base + H * 0.15, gem.top - H * 0.3, Math.random()),
        side: Math.random() < 0.5 ? -1 : 1, len: (phone ? 22 : 40) + Math.random() * (phone ? 45 : 110),
      }));

      /* The gem is a neat grid with as many places as there are dots */
      const cell = Math.sqrt(gem.w * gem.h / 2 / homes.length), spots = [];
      for (let y = -gem.h / 2 + cell / 2; y < gem.h / 2; y += cell) {
        const half = Math.floor((1 - Math.abs(y) / (gem.h / 2)) * gem.w / 2 / cell);
        for (let c = -half; c <= half; c++) spots.push([gem.x + c * cell, gem.y + y]);
      }
      for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
      gemR = cell * 0.36;

      const keep = dots.length === homes.length;
      dots = homes.map(([x, y], i) => {
        const hx = (W - wordW) / 2 + x, hy = midY - h / 2 + y;
        const spot = spots[i % spots.length];
        const old = keep && dots[i];
        return {
          hx, hy, vx: 0, vy: 0, x: old ? hx : Math.random() * W, y: old ? hy : Math.random() * H,
          gx: spot[0], gy: spot[1],
          s: strands[Math.floor(Math.random() * n)], run: Math.random(), late: Math.random(), k: 0.03 + Math.random() * 0.05,
        };
      });
    };

    const tick = t => {
      raf = requestAnimationFrame(tick);
      if (!visible || !activeRef.current || !W) return;
      if (!born) born = t;
      const view = canvas.getBoundingClientRect(), host = section.current.getBoundingClientRect();
      const cam = view.top - host.top, last = host.height - H;
      ctx.clearRect(0, 0, W, H);
      ctx.save(); ctx.translate(0, -cam);

      /* How far down the roots have grown: some on opening, the rest on scroll */
      const grown = ramp((t - born) / 1000, 0.7, 2.6);
      const reach = Math.min(gem.top, lerp(base, H * 0.9, grown) + cam);
      const from = Math.max(base, cam - 20), to = Math.min(reach, cam + H + 20);

      const lines = () => {
        for (const s of strands) {
          const end = Math.min(to, reach === gem.top ? reach : reach - s.lag * H * grown);
          if (end <= from) continue;
          ctx.beginPath();
          for (let y = from; y < end; y += 12) ctx.lineTo(strandX(s, y), y);
          ctx.lineTo(strandX(s, end), end); ctx.stroke();
        }
        for (const w of twigs) {
          const g = clamp01((reach - w.y - 60) / (H * 0.3));
          if (!g || w.y < cam - 160 || w.y > cam + H) continue;
          const x = strandX(w.s, w.y), l = w.len * g * (2 - g);
          ctx.beginPath(); ctx.moveTo(x, w.y);
          ctx.quadraticCurveTo(x + w.side * l * 0.25, w.y + l * 0.55, x + w.side * l, w.y + l * 0.75); ctx.stroke();
        }
      };
      /* Ink above the ground line, paper below it. The ground is at y = H. */
      ctx.lineWidth = 1.1;
      if (cam < H) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); ctx.strokeStyle = "rgba(10,10,11,.62)"; lines(); ctx.restore(); }
      if (cam > 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, H, W, host.height); ctx.clip(); ctx.strokeStyle = "rgba(249,249,247,.5)"; lines(); ctx.restore(); }

      for (const d of dots) {
        const go = ramp(cam / H, 0.06 + d.late * 0.3, 0.42 + d.late * 0.4);
        const land = ramp(cam, last - H * (0.62 - d.late * 0.2), last - H * (0.22 - d.late * 0.16));
        let tx = d.hx, ty = d.hy;
        if (go > 0) {
          const y = Math.min(gem.top, Math.max(base, cam + H * (0.04 + d.run * 0.78) + Math.sin(t * 0.0006 + d.late * 6.28) * 26));
          tx = lerp(tx, strandX(d.s, y), go); ty = lerp(ty, y, go);
        }
        if (land > 0) { tx = lerp(tx, d.gx, land); ty = lerp(ty, d.gy, land); }
        const loose = go * (1 - land), k = d.k + go * 0.12;
        if (loose < 0.5) {
          const dx = d.x - mouse.x, dy = d.y - mouse.y, q = dx * dx + dy * dy, r = W < 640 ? 48 : 90;
          if (q < r * r && q > 0) { const m = Math.sqrt(q), f = (r - m) / r * 5; d.vx += dx / m * f; d.vy += dy / m * f; }
        }
        d.vx = (d.vx + (tx - d.x) * k) * 0.8; d.vy = (d.vy + (ty - d.y) * k) * 0.8;
        d.x += d.vx; d.y += d.vy;
        if (d.y < cam - 10 || d.y > cam + H + 10) continue;
        ctx.fillStyle = rgb(d.y < H ? INK : mix(PAPER, GOLD, Math.max(land, loose * 0.8)));
        ctx.beginPath(); ctx.arc(d.x, d.y, lerp(lerp(dotR, 1.7, go), gemR, land), 0, 6.2832); ctx.fill();
      }
      ctx.restore();
    };

    const onMove = e => { const r = section.current.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    const onGone = () => { mouse.x = mouse.y = -9999; };
    const onUp = e => { if (e.pointerType !== "mouse") onGone(); };
    window.addEventListener("pointermove", onMove); window.addEventListener("pointerdown", onMove);
    window.addEventListener("pointercancel", onGone); window.addEventListener("pointerup", onUp);

    /* Watch the section too: late fonts move the text blocks */
    const ro = new ResizeObserver(build);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    document.fonts.load("600 40px Array").catch(() => {}).then(() => {
      if (dead) return;
      build(); ro.observe(canvas); ro.observe(section.current); io.observe(canvas); raf = requestAnimationFrame(tick);
    });

    return () => {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerdown", onMove);
      window.removeEventListener("pointercancel", onGone); window.removeEventListener("pointerup", onUp);
    };
  }, [word, section]);

  return <canvas ref={ref} className="root-canvas" aria-hidden="true" />;
}
