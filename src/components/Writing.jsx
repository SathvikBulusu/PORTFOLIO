import { useEffect, useRef } from "react";
import gsap from "gsap";
import { usePlain } from "./scroll";

/* Every post is listed. A post becomes a link once it has a real href. */
const WRITES = {
  "May '26": [
    { title:"The AI Speed Run, why I'm doing this",            href:"#" },
    { title:"NumPy: C under the hood, arrays all the way down", href:"#" },
    { title:"Pandas: humbled by syntax, schooled by datetime",  href:"#" },
  ],
  "Jun '26": [
    { title:"EDA complete: a decade of Python in under 10 hours", href:"#" },
    { title:"ML kickoff: problem selection & the parameter split", href:"#" },
  ],
};

export default function Writing() {
  const plain = usePlain();
  const ref = useRef(null);

  /* Titles slide right and darken as they cross the middle of the screen */
  useEffect(() => {
    if (plain) return;
    const rows = [...ref.current.querySelectorAll(".post")];
    let was = "";
    const tick = () => {
      const h = window.innerHeight, box = ref.current.getBoundingClientRect();
      const key = `${Math.round(box.top)},${window.innerWidth}`;
      if (key === was || box.bottom < 0 || box.top > h) return;
      was = key;
      const reach = window.innerWidth < 640 ? 22 : 110;
      const ys = rows.map(r => r.getBoundingClientRect());
      rows.forEach((r, i) => {
        const d = (ys[i].top + ys[i].height / 2 - h * 0.5) / (h * 0.3), near = Math.exp(-d * d * 2.2);
        r.style.transform = `translateX(${near * reach}px)`;
        r.style.opacity = 0.45 + near * 0.55;
      });
    };
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); rows.forEach(r => { r.style.transform = r.style.opacity = ""; }); };
  }, [plain]);

  return (
    <section id="writing" ref={ref} className="sec">
      <h2 className="rv sec-title">Writing.</h2>
      {Object.entries(WRITES).map(([month, posts]) => (
        <div key={month} className="month">
          <h3>{month}</h3>
          <div>
            {posts.map(p => p.href && p.href !== "#"
              ? <a key={p.title} href={p.href} target="_blank" rel="noopener noreferrer" data-cursor="Read" className="post">{p.title}</a>
              : <div key={p.title} className="post">{p.title}</div>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}
