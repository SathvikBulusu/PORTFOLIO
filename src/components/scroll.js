/* src/components/scroll.js — shared helpers for the scroll-driven stages. */

import { useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* Sticky stages are replaced by plain, fully visible content when the visitor
   asks for reduced motion, or when the screen is too short to hold a stage. */
const PLAIN = "(prefers-reduced-motion: reduce), (max-height: 540px)";

export function usePlain() {
  const [plain, setPlain] = useState(() => window.matchMedia(PLAIN).matches);
  useEffect(() => {
    const mq = window.matchMedia(PLAIN);
    const on = () => setPlain(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  /* Stages and plain layouts differ in height, so re-measure after a switch */
  useEffect(() => { ScrollTrigger.refresh(); }, [plain]);
  return plain;
}

/* Calls draw(0..1) as the element travels through the screen, slightly eased.
   Returns a cleanup function. */
export function scrub(trigger, draw, vars = {}) {
  const s = { p: 0 };
  draw(0);
  const tween = gsap.to(s, {
    p: 1, ease: "none", onUpdate: () => draw(s.p),
    scrollTrigger: { trigger, start: "top top", end: "bottom bottom", scrub: 0.4, ...vars },
  });
  return () => { tween.scrollTrigger?.kill(); tween.kill(); };
}

export const clamp01 = v => Math.min(1, Math.max(0, v));
/* 0 before a, 1 after b, smooth in between */
export const ramp = (v, a, b) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
