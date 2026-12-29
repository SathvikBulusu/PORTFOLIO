/* src/components/Skills.jsx — the skills as a 3D cylinder of words that
   turns on scroll. */

import { useEffect, useRef } from "react";
import { scrub, usePlain } from "./scroll";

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

const WORDS = SKILLS_GROUPS.flatMap(g => g.items.map(text => ({ text, group: g.group })));
const STEP = 17; /* degrees between two words on the cylinder */

export default function Skills() {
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
