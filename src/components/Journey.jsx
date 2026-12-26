/* src/components/Journey.jsx — the four eras as cards that stack up on scroll,
   and the skills as a 3D cylinder of words that turns on scroll. */

import { useEffect, useRef } from "react";
import { scrub, usePlain } from "./scroll";

/* ── Journey arc cards ── */
const ARC_CARDS = [
  { n:"01", period:"2021–22", era:"Streamer",
    desc:"Built live production systems from scratch. Layouts, overlays, OBS automation. First time I cared about how something felt, not just whether it ran.",
    tags:["Design","Live Systems","Social Media"] },
  { n:"02", period:"2022–25", era:"Data Science",
    desc:"Self-taught the full DS stack. Learned to ask the right question before opening a notebook. Data without context is just noise.",
    tags:["Analytics","Python","Machine Learning","SQL"] },
  { n:"03", period:"2025–26", era:"Applied AI",
    desc:"Interned at Moneyview under Consumer Insights. Built PRIMA end-to-end. First time I fully owned a product from 0 to 1.",
    tags:["LLM Engineering","Voice Agents","Product Analytics"] },
  { n:"04", period:"Now", era:"AI Engineering",
    desc:"AI is the medium. Building systems that solve real problems at scale. Moving with precision.",
    tags:["AI Engineering","Systems","Scale"] },
];

/* ── Skills data ── */
const SKILLS_GROUPS = [
  {
    group: "LLMs & Providers",
    items: ["Gemini", "Claude", "OpenAI", "Ollama"]
  },
  {
    group: "AI Engineering",
    items: [
      "Prompt Engineering",
      "Few-Shot Prompting",
      "Structured Outputs (JSON Schema)",
      "Model Routing",
      "Multi-Provider LLM Inference",
      "Asynchronous Batch Processing"
    ]
  },
  {
    group: "Data Science",
    items: [
      "Python",
      "SQL",
      "Pandas",
      "NumPy",
      "Scikit-learn",
      "EDA",
      "Machine-Learning",
      "Statistics"
    ]
  },
  {
    group: "Analytics & BI",
    items: ["BigQuery", "Metabase", "Streamlit"]
  },
  {
    group: "Frontend",
    items: ["React", "Next.js", "Tailwind CSS", "Vite"]
  },
  {
    group: "Backend & Infra",
    items: ["Next.js API Routes", "Node.js", "PostgreSQL", "REST APIs"]
  },
  {
    group: "Tools",
    items: ["Git", "GitHub", "Confluence", "Notion"]
  }
];

export default function Journey() {
  const plain = usePlain();
  const cards = useRef([]);

  /* A covered card shrinks back a little as the next one slides over it */
  useEffect(() => {
    if (plain) return;
    const stops = cards.current.slice(1).map((next, i) =>
      scrub(next, p => { cards.current[i].style.transform = `scale(${1 - p * 0.07}) rotateX(${p * 5}deg)`; },
        { start: "top bottom", end: "top 14%" }));
    return () => { stops.forEach(f => f()); cards.current.forEach(c => { if (c) c.style.transform = ""; }); };
  }, [plain]);

  return (
    <section id="journey" className="sec">
      <h2 className="rv sec-title">Journey</h2>
      <div className={plain ? "eras plain" : "eras"}>
        {ARC_CARDS.map((c, i) => (
          <div key={c.n} className="era-slot" style={{ "--i": i }}>
            <article ref={el => cards.current[i] = el} className={`era${i === ARC_CARDS.length - 1 ? " now" : ""}`}>
              <div className="era-n" aria-hidden="true">{c.n}</div>
              <div className="era-body">
                <div className="era-when">{c.period}</div>
                <h3>{c.era}</h3>
                <p>{c.desc}</p>
                <div className="tags">{c.tags.map(t => <span key={t}>{t}</span>)}</div>
              </div>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}

const WORDS = SKILLS_GROUPS.flatMap(g => g.items.map(text => ({ text, group: g.group })));
const STEP = 17; /* degrees between two words on the cylinder */

export function Skills() {
  const plain = usePlain();
  const stage = useRef(null), words = useRef([]), group = useRef(null);

  useEffect(() => {
    if (plain) return;
    let last = 0;
    const draw = p => {
      last = p;
      const pos = p * (WORDS.length - 1);
      const line = Math.min(window.innerHeight * 0.115, window.innerWidth * 0.13), R = line / (2 * Math.tan(STEP * Math.PI / 360));
      words.current.forEach((el, i) => {
        const a = (i - pos) * STEP, show = Math.abs(a) < 84;
        el.style.visibility = show ? "visible" : "hidden";
        if (!show) return;
        el.style.transform = `translate(-50%,-50%) translateZ(${-R}px) rotateX(${-a}deg) translateZ(${R}px)`;
        el.style.opacity = 0.1 + 0.9 * Math.cos(a * Math.PI / 180) ** 2.4;
      });
      group.current.textContent = WORDS[Math.round(pos)].group;
    };
    const stop = scrub(stage.current, draw);
    const onResize = () => draw(last);
    window.addEventListener("resize", onResize);
    return () => { stop(); window.removeEventListener("resize", onResize); };
  }, [plain]);

  if (plain) return (
    <section id="skills" key="plain" className="sec">
      <h2 className="sec-title">Skills</h2>
      <div className="skills-plain">
        {SKILLS_GROUPS.map(g => (
          <div key={g.group}><h3>{g.group}</h3><div className="tags">{g.items.map(t => <span key={t}>{t}</span>)}</div></div>
        ))}
      </div>
    </section>
  );

  return (
    <section id="skills" key="stage" ref={stage} className="skills" style={{ height: `${WORDS.length * 11 + 100}vh` }}>
      <div className="skills-view">
        <div className="skills-head">
          <h2 className="sec-title">Skills</h2>
          <div ref={group} className="skills-group" aria-hidden="true" />
        </div>
        <ul className="cyl">
          {WORDS.map((w, i) => <li key={w.group + w.text} ref={el => words.current[i] = el} style={{ "--len": w.text.length }}>{w.text}</li>)}
        </ul>
      </div>
    </section>
  );
}
