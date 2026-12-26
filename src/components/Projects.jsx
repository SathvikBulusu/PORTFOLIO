/* src/components/Projects.jsx — Mirror. The name and its reflection drift in
   from opposite sides and lock together as you scroll. */

import { useEffect, useRef } from "react";
import { scrub, ramp, usePlain } from "./scroll";

export default function Projects() {
  const plain = usePlain();
  const stage = useRef(null), top = useRef(null), low = useRef(null), line = useRef(null), copy = useRef(null);

  useEffect(() => {
    if (plain) return;
    return scrub(stage.current, p => {
      const off = 1 - ramp(p, 0, 0.62), late = ramp(p, 0.5, 0.78);
      top.current.style.transform = `translateX(${-off * 62}vw) skewX(${off * -24}deg)`;
      low.current.style.transform = `translateX(${off * 62}vw) scaleY(-1) skewX(${off * -24}deg)`;
      line.current.style.transform = `scaleX(${1 - off})`;
      copy.current.style.opacity = late;
      copy.current.style.transform = `translateY(${(1 - late) * 30}px)`;
    }, { start: "top 70%" });
  }, [plain]);

  return (
    <section id="projects" ref={stage} data-dark key={plain ? "plain" : "stage"} className={plain ? "mirror plain" : "mirror"}>
      <div className="mirror-view">
        <div className="mirror-label">Projects</div>
        <h2 ref={top} className="mirror-word">Mirror</h2>
        <div ref={line} className="mirror-line" />
        <div ref={low} className="mirror-word mirror-low" aria-hidden="true">Mirror</div>
        <div ref={copy} className="mirror-copy">
          <p>A consumer intelligence platform. Much bigger than Prima, and what I'm building now.</p>
          <span>More coming soon</span>
        </div>
      </div>
    </section>
  );
}
