/* src/components/BuildsWheel.jsx — a curved wheel of project names that turns
   as you scroll. The name at the pointer has its story open beside it. */

import { useEffect, useRef } from "react";
import { scrub } from "./scroll";

const wrap = (i, n) => ((i % n) + n) % n;

export default function BuildsWheel({ items }) {
  const n = items.length;
  const stage = useRef(null), names = useRef([]), panels = useRef([]), titles = useRef([]), count = useRef(null);
  const groups = [...new Set(items.map(i => i.group))];
  /* The names repeat around the wheel so it never shows a gap */
  const slots = Array.from({ length: n * 3 }, (_, i) => i - n);

  useEffect(() => {
    let last = 0;
    const draw = p => {
      last = p;
      /* Rest on each name for a while, then turn to the next */
      const raw = p * (n - 1), base = Math.floor(raw), f = raw - base;
      const pos = base + Math.min(1, Math.max(0, (f - 0.34) / 0.32)) ** 1.5 * (f < 1 ? 1 : 0);
      const small = window.innerWidth < 900, h = window.innerHeight, w = window.innerWidth;
      const R = small ? 330 : h * 0.72, step = small ? 9.5 : 8.5;
      const cx = small ? -R + 34 : -R + Math.max(70, (w - 1240) / 2 + 40), cy = small ? h * 0.235 : h * 0.53;
      names.current.forEach((el, k) => {
        const off = slots[k] - pos, a = off * step * Math.PI / 180, near = Math.max(0, 1 - Math.abs(off));
        el.style.transform = `translate(${cx + (R + near * 34) * Math.cos(a)}px, ${cy + R * Math.sin(a)}px) translateY(-50%) rotate(${off * step}deg)`;
        el.style.opacity = Math.max(0, 0.42 - Math.abs(off) * 0.045) + near * 0.6;
      });
      const on = Math.min(n - 1, Math.round(pos));
      panels.current.forEach((el, k) => {
        const d = k - pos, near = Math.max(0, 1 - Math.abs(d) * 1.7);
        el.style.opacity = near;
        el.style.transform = `translateY(${d * 90}px) rotateX(${d * -22}deg)`;
        el.style.zIndex = k === on ? 2 : 1;
      });
      titles.current.forEach((el, k) => { el.style.opacity = groups[k] === items[on].group ? 1 : 0; });
      count.current.textContent = `${on + 1} / ${n}`;
    };
    const stop = scrub(stage.current, draw);
    const onResize = () => draw(last);
    window.addEventListener("resize", onResize);
    return () => { stop(); window.removeEventListener("resize", onResize); };
  }, [items]);

  return (
    <div ref={stage} className="wheel" style={{ height: `${n * 75 + 60}vh` }}>
      <div className="wheel-view">
        <div className="wheel-head">
          <div style={{ position: "relative", flex: 1 }}>
            {groups.map((g, k) => <h3 key={g} ref={el => titles.current[k] = el} className="wheel-title">{g}</h3>)}
          </div>
          <span ref={count} aria-hidden="true" className="wheel-count" />
        </div>

        <div className="wheel-names" aria-hidden="true">
          {slots.map((s, k) => <span key={s} ref={el => names.current[k] = el} className="wheel-name">{items[wrap(s, n)].short}</span>)}
          <i className="wheel-pointer" />
        </div>

        <div className="wheel-panels">
          {items.map((e, k) => (
            <article key={e.name} ref={el => panels.current[k] = el} className="wheel-panel">
              <h4>{e.name}</h4>
              <h5>Problem</h5><p>{e.problem}</p>
              <h5>Solution</h5><p>{e.solution}</p>
              <h5>Why I did this</h5><p className="why">{e.why}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
