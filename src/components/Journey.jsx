/* src/components/Journey.jsx — the four eras, and the skills list.
   Both used to sit behind the hero's Journey popup; now they are in the page. */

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

const ARRAY = "'Array', monospace";
const MONO  = "'Space Mono', monospace";
const NIPPO = "'Nippo', sans-serif";

const section = { background: "#F9F9F7", padding: "120px 48px", borderTop: "1px solid #ECEAE4" };
const grid = min => ({ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${min}px), 1fr))` });

const Heading = ({ children }) => (
  <h2 className="rv" style={{ fontFamily: ARRAY, fontWeight: 600, fontSize: "clamp(2rem,5vw,4rem)", letterSpacing: ".04em", textTransform: "uppercase", color: "#0A0A0B", lineHeight: 1.05, marginBottom: 56 }}>
    {children}
  </h2>
);

const Tag = ({ children }) => (
  <span style={{ fontFamily: MONO, fontSize: ".6rem", letterSpacing: ".06em", textTransform: "uppercase", color: "#444", border: "1px solid rgba(10,10,11,0.2)", borderRadius: 5, padding: "5px 10px" }}>
    {children}
  </span>
);

export default function Journey() {
  return (
    <section id="journey" style={section}>
      <div style={{ maxWidth: 1400, margin: "0 auto" }}>
        <Heading>Journey</Heading>
        <div style={{ ...grid(260), gap: "48px 36px" }}>
          {ARC_CARDS.map((c, i) => {
            const now = i === ARC_CARDS.length - 1;
            return (
              <div key={c.n} className="rv" style={{ borderTop: `2px solid ${now ? "#9333EA" : "#0A0A0B"}`, paddingTop: 20 }}>
                <div style={{ fontFamily: MONO, fontSize: ".66rem", letterSpacing: ".12em", color: now ? "#9333EA" : "#666", marginBottom: 12 }}>{c.period}</div>
                <h3 style={{ fontFamily: ARRAY, fontWeight: 600, fontSize: "1.45rem", letterSpacing: ".03em", textTransform: "uppercase", color: "#0A0A0B", lineHeight: 1.1, marginBottom: 14 }}>{c.era}</h3>
                <p style={{ fontFamily: NIPPO, fontWeight: 300, fontSize: ".98rem", color: "#555", lineHeight: 1.7, marginBottom: 18 }}>{c.desc}</p>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>{c.tags.map(t => <Tag key={t}>{t}</Tag>)}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Skills() {
  return (
    <section id="skills" style={section}>
      <div style={{ maxWidth: 1400, margin: "0 auto" }}>
        <Heading>Skills</Heading>
        <div style={{ ...grid(280), gap: "40px 36px" }}>
          {SKILLS_GROUPS.map(g => (
            <div key={g.group} className="rv">
              <h3 style={{ fontFamily: MONO, fontWeight: 700, fontSize: ".7rem", letterSpacing: ".14em", textTransform: "uppercase", color: "#0A0A0B", marginBottom: 14 }}>{g.group}</h3>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{g.items.map(it => <Tag key={it}>{it}</Tag>)}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
