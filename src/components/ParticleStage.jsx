/* src/components/ParticleStage.jsx — the one canvas behind the hero.
   1. SATHVIK gathers out of scattered dots when the page opens
   2. Scrolling breaks the name apart while the page turns black
   3. The bio forms out of tiny glowing particles, in reading order
   The canvas is decorative: the same words are in the page as real text. */

import { useEffect, useRef } from "react";
import { clamp01, ramp } from "./scroll";

const LIGHT = 249, DARK = 10;

export default function ParticleStage({ text, progress, active }) {
  const ref = useRef(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let W = 0, H = 0, raf = 0, visible = true, dead = false;
    let dots = [], dotR = 2, lines = [], total = 0, lineH = 0, band = 1;
    const mouse = { x: -9999, y: -9999 };

    const sample = (w, h, step, paint) => {
      const off = document.createElement("canvas"); off.width = Math.ceil(w); off.height = Math.ceil(h);
      const o = off.getContext("2d", { willReadFrequently: true }); paint(o);
      const d = o.getImageData(0, 0, off.width, off.height).data, out = [];
      for (let y = 0; y < off.height; y += step) for (let x = 0; x < off.width; x += step)
        if (d[(y * off.width + x) * 4 + 3] > 110) out.push([x, y]);
      return out;
    };

    const buildName = () => {
      ctx.font = "600 100px Array, monospace";
      const per = ctx.measureText("SATHVIK").width / 100;
      const w = W < 640 ? W * 0.9 : Math.min(W * 0.62, 1000), size = w / per, h = size * 1.3;
      const gap = Math.max(3, Math.round(w / 150));
      dotR = gap * (W < 640 ? 0.5 : 0.4);
      const x0 = (W - w) / 2, y0 = H * 0.42 - h / 2;
      dots = sample(w + 4, h, gap, o => {
        o.font = `600 ${size}px Array, monospace`; o.textBaseline = "middle"; o.fillText("SATHVIK", 0, h / 2);
      }).map(([x, y]) => {
        const a = Math.random() * Math.PI * 2, far = 0.25 + Math.random() * 0.9;
        return {
          hx: x0 + x, hy: y0 + y, vx: 0, vy: 0,
          x: Math.random() * W, y: Math.random() * H,
          sx: Math.cos(a) * W * 0.55 * far, sy: Math.sin(a) * H * 0.6 * far - H * 0.12,
          k: 0.018 + Math.random() * 0.05, late: Math.random() * 0.35,
        };
      });
    };

    const buildText = () => {
      const dpr = canvas.width / W;
      const size = Math.max(19, Math.min(W * 0.031, 42)), font = `600 ${size}px Array, monospace`;
      const max = Math.min(W * 0.88, 1080);
      lineH = size * 1.62; ctx.font = font;
      const rows = []; let row = "";
      text.split(" ").forEach(w => {
        const next = row ? `${row} ${w}` : w;
        if (row && ctx.measureText(next).width > max) { rows.push(row); row = w; } else row = next;
      });
      rows.push(row);
      const x0 = (W - max) / 2, y0 = (H - rows.length * lineH) / 2;
      total = 0;
      lines = rows.map((r, i) => {
        const w = ctx.measureText(r).width;
        const img = document.createElement("canvas"); img.width = Math.ceil((w + 4) * dpr); img.height = Math.ceil(lineH * dpr);
        const o = img.getContext("2d"); o.scale(dpr, dpr); o.font = font; o.textBaseline = "middle"; o.fillStyle = "#F9F9F7"; o.fillText(r, 0, lineH / 2);
        const pts = sample(w + 4, lineH, 2, c => { c.font = font; c.textBaseline = "middle"; c.fillText(r, 0, lineH / 2); })
          .map(([x, y]) => ({ x, y, a: Math.random(), b: Math.random() - 0.5, c: Math.random() * 6.28 }));
        const line = { img, w, x: x0, y: y0 + i * lineH, from: total, pts };
        total += w; return line;
      });
      band = Math.min(max * 0.75, 520);
    };

    const build = () => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || (Math.round(r.width) === W && Math.abs(r.height - H) < 1)) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.round(r.width); H = r.height;
      canvas.width = W * dpr; canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildName(); buildText();
    };

    const drawName = (p, t) => {
      const fade = 1 - ramp(p, 0.2, 0.36);
      if (fade <= 0) return;
      const c = Math.round(DARK + (LIGHT - DARK) * ramp(p, 0.08, 0.2));
      const reach = W < 640 ? 45 : 85;
      ctx.globalAlpha = fade;
      for (const d of dots) {
        const e = ramp(p, 0.02 + d.late * 0.12, 0.34);
        const tx = d.hx + d.sx * e, ty = d.hy + d.sy * e + Math.sin(t * 0.0016 + d.hx * 0.012) * 2.4;
        const dx = d.x - mouse.x, dy = d.y - mouse.y, q = dx * dx + dy * dy;
        if (q < reach * reach && q > 0) { const m = Math.sqrt(q), f = (reach - m) / reach * 5; d.vx += dx / m * f; d.vy += dy / m * f; }
        const k = d.k + e * 0.12;
        d.vx = (d.vx + (tx - d.x) * k) * 0.8; d.vy = (d.vy + (ty - d.y) * k) * 0.8;
        d.x += d.vx; d.y += d.vy;
        /* Fast dots flash violet, then settle back to ink */
        const hot = clamp01((Math.hypot(d.vx, d.vy) - 1.2) / 9) * (1 - e);
        ctx.fillStyle = hot > 0.03 ? `rgb(${Math.round(c + (147 - c) * hot)},${Math.round(c + (51 - c) * hot)},${Math.round(c + (234 - c) * hot)})` : `rgb(${c},${c},${c})`;
        ctx.beginPath(); ctx.arc(d.x, d.y, dotR, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const drawText = (p, t) => {
      const s = clamp01((p - 0.3) / 0.56);
      if (s <= 0) return;
      const front = s * (total + band), dpr = canvas.width / W;
      ctx.fillStyle = "#F9F9F7";
      for (const l of lines) {
        const solid = Math.min(l.w + 4, front - band - l.from);
        if (solid > 0) ctx.drawImage(l.img, 0, 0, Math.ceil(solid * dpr), l.img.height, l.x, l.y, Math.ceil(solid * dpr) / dpr, lineH);
        if (solid >= l.w || front < l.from) continue;
        for (const q of l.pts) {
          if (q.x < solid) continue;
          const f = (front - l.from - q.x) / band;
          if (f <= 0) continue;
          const loose = (1 - f) * (1 - f);
          const x = l.x + q.x + loose * (40 + q.a * W * 0.32) + Math.sin(t * 0.001 + q.c) * loose * 10;
          const y = l.y + q.y + loose * q.b * H * 0.5 + Math.cos(t * 0.0012 + q.c) * loose * 10;
          ctx.globalAlpha = Math.min(1, f * f * 1.6 + 0.04);
          const z = f > 0.8 ? 2 : 1.3;
          ctx.fillRect(x, y, z, z);
        }
      }
      ctx.globalAlpha = 1;
    };

    /* Fine glowing dust that hangs in the dark part of the stage */
    const dust = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), s: 0.4 + Math.random(), c: Math.random() * 6.28 }));
    const drawDust = (p, t) => {
      const on = ramp(p, 0.16, 0.32);
      if (!on) return;
      ctx.fillStyle = "#cfc4ff";
      for (const d of dust) {
        const y = ((d.y - t * 0.000006 * d.s - p * 0.25 * d.s) % 1 + 1) % 1;
        ctx.globalAlpha = on * (0.25 + 0.3 * Math.sin(t * 0.001 * d.s + d.c));
        if (ctx.globalAlpha > 0) { ctx.beginPath(); ctx.arc((d.x + Math.sin(t * 0.0002 + d.c) * 0.01) * W, y * H, d.s, 0, 6.2832); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
    };

    const tick = t => {
      raf = requestAnimationFrame(tick);
      if (!visible || !activeRef.current || !W) return;
      ctx.clearRect(0, 0, W, H);
      const p = progress.current;
      drawDust(p, t); drawName(p, t); drawText(p, t);
    };

    const onMove = e => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    const onGone = () => { mouse.x = mouse.y = -9999; };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onMove);
    window.addEventListener("pointercancel", onGone);
    const onUp = e => { if (e.pointerType !== "mouse") onGone(); };
    window.addEventListener("pointerup", onUp);

    const ro = new ResizeObserver(build);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    /* The name is drawn in Array, so wait for that font before sampling it */
    document.fonts.load("600 40px Array").catch(() => {}).then(() => {
      if (dead) return;
      build(); ro.observe(canvas); io.observe(canvas); raf = requestAnimationFrame(tick);
    });

    return () => {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerdown", onMove);
      window.removeEventListener("pointercancel", onGone); window.removeEventListener("pointerup", onUp);
    };
  }, [text, progress]);

  return <canvas ref={ref} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 2, pointerEvents: "none" }} />;
}
