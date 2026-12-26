/* src/components/Work.jsx — Moneyview, told entirely through scroll.
   1. A box "loads" (the wave draws) as the visitor scrolls
   2. The box opens to fill the screen
   3. Prima follows in the page, then a wheel turns through the agents and dashboards
   Nothing here needs a click. */

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import PrimaDiagram from "./PrimaDiagram";
import BuildsWheel from "./BuildsWheel";
import { usePlain } from "./scroll";
import mvLogo from "../images/mv.jpg";

gsap.registerPlugin(ScrollTrigger);

/* ─────────────────────────────────────────────────────────────
   DATA
───────────────────────────────────────────────────────────── */

const ROLE   = "Applied AI Intern · Consumer Insights";
const PERIOD = "Sep 2025 — Jun 2026";

const ORIGIN_STORY = {
  heading: "The Experience",
  body: "I joined Moneyview's Consumer Insights team to understand how primary research actually worked before building AI automations. I spent the first 2 months learning how qualitative studies ran, where responses got manually coded, and where time actually disappeared. In parallel I started exploring voice agents, and along the way I realised there was no AI infrastructure for the CI team. So I built the foundation first: LLM provider access (Gemini, Claude and open source models such as Qwen 3.5 Thinking, Nvidia Nemotron and Llama 3.1), cloud tooling (BigQuery, GCP), and set-up on Metabase, Cloud Anix and Confluence. Then I started building things that actually mattered.",
};

const PRIMA_ENTRY = {
  problem: "A typical research study means 300–500 people answering 15–20 open-ended questions. Every response needs manual classification. Before PRIMA, that meant one of three things: a team hand-coding responses for days, a colleague's fragile one-column Google Sheets script, or pasting into ChatGPT with no structure, no batching, and no cost tracking.",
  solution: "The strategy was to build a provider-agnostic research platform with structured outputs at the center — not a ChatGPT wrapper. Designed PRIMA around configurable few-shot prompts, enum-constrained JSON schema for consistent outputs, and server-side batch processing to eliminate the browser's 6-connection parallelism limit. Built as a proper product with project management, token cost tracking, and audit logs — something the team could hand off and run independently.",
  techniques: ["Multi-provider inference (Gemini/Claude/Ollama)", "Enum-constrained JSON schema", "Few-shot classification", "Server-side parallel processing", "Prompt caching via systemInstruction"],
  impact: [
    { n: "71×", t: "faster after moving processing server-side. The same dataset went from 9.5 hours to 8 minutes once the browser's 6-connection limit stopped throttling parallelism." },
    { n: "84%", t: "fewer reasoning tokens after tuning the model's thinking-level default, with zero accuracy loss on classification." },
    { n: "6",   t: "researchers using it daily. It replaced a process that used to take 2–3 days with one that takes minutes." },
  ],
};

const VOICE_AGENT_ENTRIES = [
  {
    name: "AI Voice Agents", short: "Voice Agents",
    problem: "The team needed a scalable way to collect qualitative feedback without manually calling every user.",
    solution: "Built and optimised voice bot workflows for Product Retention and Superhome Drop-off — prompt design, extraction logic, and Metabase dashboards, processing 45,000+ calls.",
    why: "Voice is a different failure mode than text. I wanted to see where LLMs break when input is spoken and messy, not typed and clean.",
  },
  {
    name: "Transcript Intelligence", short: "Transcripts",
    problem: "The internal transcript tool split identical issues into duplicate buckets — \"network issue\" and \"network issues\" — from unstructured prompting.",
    solution: "Rebuilt the pipeline with few-shot examples and JSON schema outputs on Gemini 2.5 Pro, producing one consistent taxonomy that fed straight into the support dashboard.",
    why: "This was a tool other people relied on every day. I wanted to fix what was actually broken, not just ship something new next to it.",
  },
  {
    name: "Cohort Splitter", short: "Cohort Splitter",
    problem: "Every study started the same way — 25 minutes of manual cohort-building before any actual research could begin. Same segmentation logic, different data, rebuilt by hand each time.",
    solution: "Automated the full pipeline. Define the parameters once, run it, cohorts ready in 20 seconds. Removed a recurring pre-study blocker from every researcher's workflow.",
    why: "The bottleneck kept showing up across projects. A one-time build was the only answer that actually scaled.",
  },
];

const ANALYTICS_ENTRIES = [
  {
    name: "Support Intelligence Dashboard", short: "Support Trends",
    problem: "Leadership had no consolidated view of customer support trends across pre and post-disbursal issues.",
    solution: "Built a Streamlit dashboard combining LLM-categorised tickets with month-on-month trend analysis, directly informing a regional hiring decision by the Head of Customer Support.",
    why: "Analytics only matters if someone acts on it. I wanted to build something that changed a real decision, not a chart nobody opens.",
  },
  {
    name: "Income Cohort Dashboard", short: "Income Cohorts",
    problem: "Senior researchers rebuilt income segmentation by hand for every new cohort study.",
    solution: "Built an automated dashboard that continuously updates income ranges across every Moneyview product for cohort analysis and questionnaire design.",
    why: "I wanted research teams spending their time on the questions, not reassembling the same spreadsheet.",
  },
  {
    name: "Women's Lending Cohort Dashboard", short: "Women's Lending",
    problem: "There was no clear internal view of repayment behaviour across user segments to guide marketing spend.",
    solution: "Built a Metabase dashboard surfacing repayment patterns from internal data, which directly informed a shift toward women-focused lending campaigns.",
    why: "I wanted a dashboard that stakeholders actually opened before making a call, not one built for its own sake.",
  },
  {
    name: "FGD Analytics Dashboard", short: "Focus Groups",
    problem: "Focus group research was scattered across individual files with no way to compare studies or track progress.",
    solution: "Built a centralised dashboard consolidating every FGD into one place for cross-study comparison and historical review.",
    why: "Research the team already did was getting lost. I wanted it to compound instead of disappearing after one report.",
  },
];

const BUILDS = [
  ...VOICE_AGENT_ENTRIES.map(e => ({ ...e, group: "AI Agents" })),
  ...ANALYTICS_ENTRIES.map(e => ({ ...e, group: "Analytics" })),
];

const RESEARCH_LINE =
  "Also led primary research across six other product areas — digital gold adoption, personal loan repeat behaviour, balance transfer drivers, credit accessibility, UPI activation, and partner ecosystem research — from survey design through stakeholder presentation.";

/* ─────────────────────────────────────────────────────────────
   STYLE TOKENS
───────────────────────────────────────────────────────────── */
const ARRAY = "'Array', monospace";
const NIPPO = "'Nippo', sans-serif";
const MONO  = "'Space Mono', monospace";
const GREEN = "#0F3D2A";

const bodyText = { fontFamily: NIPPO, fontWeight: 300, fontSize: "1rem", color: "#444", lineHeight: 1.75 };
const autoGrid = min => ({ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${min}px), 1fr))` });

const SectionLabel = ({ text }) => (
  <div style={{
    fontFamily: MONO, fontSize: ".68rem", letterSpacing: ".16em",
    textTransform: "uppercase", color: "#555", fontWeight: 700, marginBottom: 8,
  }}>
    {text}
  </div>
);

/* Chapter heading on the green background */
const Chapter = ({ title, note }) => (
  <div className="work-in" style={{ margin: "110px 0 32px" }}>
    <h3 style={{
      fontFamily: ARRAY, fontWeight: 600, fontSize: "clamp(1.8rem,4.4vw,3.2rem)",
      letterSpacing: ".03em", textTransform: "uppercase", color: "#F9F9F7", lineHeight: 1.1,
    }}>
      {title}
    </h3>
    <p style={{ fontFamily: NIPPO, fontWeight: 300, fontSize: "1rem", color: "#a8c0b0", marginTop: 10, lineHeight: 1.6 }}>{note}</p>
  </div>
);

const Card = ({ children, style }) => (
  <div className="work-in" style={{
    background: "#F9F9F7", borderRadius: 14, padding: "clamp(24px,4vw,48px)",
    boxShadow: "0 24px 60px rgba(0,0,0,0.28)", minWidth: 0, ...style,
  }}>
    {children}
  </div>
);

const EntryCard = ({ e }) => (
  <Card style={{ padding: "clamp(24px,3vw,36px)" }}>
    <h4 style={{ fontFamily: ARRAY, fontWeight: 600, fontSize: "1.3rem", letterSpacing: ".02em", textTransform: "uppercase", color: "#0A0A0B", lineHeight: 1.2, marginBottom: 20 }}>
      {e.name}
    </h4>
    <SectionLabel text="Problem" />
    <p style={{ ...bodyText, marginBottom: 18 }}>{e.problem}</p>
    <SectionLabel text="Solution" />
    <p style={{ ...bodyText, marginBottom: 18 }}>{e.solution}</p>
    <SectionLabel text="Why I did this" />
    <p style={{ ...bodyText, color: "#666", fontStyle: "italic" }}>{e.why}</p>
  </Card>
);

/* ─────────────────────────────────────────────────────────────
   COMPONENT
───────────────────────────────────────────────────────────── */
export default function Work() {
  const plain = usePlain();
  const sectionRef = useRef(null);
  const stageRef   = useRef(null);
  const boxRef     = useRef(null);
  const waveRef    = useRef(null);
  const maskRef    = useRef(null);
  const pctRef     = useRef(null);
  const logoRef    = useRef(null);
  const titleRef   = useRef(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add({
      small:  "(max-width: 640px)",
      motion: "(prefers-reduced-motion: no-preference)",
      still:  "(prefers-reduced-motion: reduce)",
    }, ctx => {
      const { small, still } = ctx.conditions;

      /* Reduced motion: show the opened box, skip the loading sequence */
      if (still) {
        gsap.set(stageRef.current, { height: "100vh" });
        gsap.set(boxRef.current, { backgroundColor: GREEN });
        gsap.set(waveRef.current, { autoAlpha: 0 });
        gsap.set(logoRef.current, { yPercent: -50, xPercent: -50, y: -120 });
        return;
      }

      /* Inset values are tweened as numbers: browsers shorten the clip-path
         string, which makes GSAP open the box unevenly if it tweens the string. */
      const load = { p: 0 };
      const box  = small ? { y: 33, x: 7, r: 18 } : { y: 28, x: 27, r: 18 };
      const drawBox = () => {
        boxRef.current.style.clipPath = `inset(${box.y}% ${box.x}% ${box.y}% ${box.x}% round ${box.r}px)`;
      };

      drawBox();
      gsap.set(boxRef.current,   { backgroundColor: "#111111" });
      gsap.set(maskRef.current,  { clipPath: "inset(0 100% 0 0)" });
      gsap.set(logoRef.current,  { xPercent: -50, yPercent: -50, autoAlpha: 0, scale: 0.8 });
      gsap.set(titleRef.current, { autoAlpha: 0, y: 28 });

      gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: stageRef.current, start: "top 55%", end: "bottom bottom", scrub: 0.6 },
      })
        /* 1. load inside the box */
        .to(load, {
          p: 100, duration: 45,
          onUpdate: () => {
            maskRef.current.style.clipPath = `inset(0 ${100 - load.p}% 0 0)`;
            pctRef.current.textContent = `Loading ${Math.round(load.p)}%`;
          },
        }, 0)
        .to(logoRef.current, { autoAlpha: 1, scale: 1, duration: 10 }, 22)
        /* 2. the box opens */
        .to(waveRef.current, { autoAlpha: 0, duration: 8 }, 48)
        .to(box, { x: 0, y: 0, r: 0, duration: 26, ease: "power1.inOut", onUpdate: drawBox }, 50)
        .to(boxRef.current, { backgroundColor: GREEN, duration: 26 }, 50)
        .to(logoRef.current, { y: -120, duration: 18, ease: "power1.inOut" }, 56)
        .to(titleRef.current, { autoAlpha: 1, y: 0, duration: 14 }, 66)
        /* 3. hold before the content scrolls in */
        .to({}, { duration: 12 });
    });

    /* Content cards fade up as they arrive */
    gsap.utils.toArray(".work-in", sectionRef.current).forEach(el => {
      gsap.fromTo(el, { opacity: 0, y: 26 }, {
        opacity: 1, y: 0, duration: 0.6, ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 88%" },
      });
    });
  }, { scope: sectionRef, dependencies: [plain], revertOnUpdate: true });

  return (
    <section ref={sectionRef} id="work" style={{ background: "#F9F9F7", borderTop: "1px solid #ECEAE4", position: "relative" }}>

      {/* ── Scroll stage: box loads, then opens ── */}
      <div ref={stageRef} style={{ height: "320vh", position: "relative" }}>
        <div style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden" }}>

          <div aria-hidden="true" style={{
            position: "absolute", top: "13%", left: "50%", transform: "translate(-50%,-50%)",
            fontFamily: ARRAY, fontSize: "clamp(2rem,8vw,7rem)", letterSpacing: ".05em",
            textTransform: "uppercase", color: "rgba(10,10,11,0.07)", whiteSpace: "nowrap",
          }}>
            Work Experience
          </div>

          <div ref={boxRef} style={{ position: "absolute", inset: 0, background: "#111111" }}>
            {/* Wave and loading count, sized to sit inside the closed box */}
            <div ref={waveRef} aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
              <div ref={maskRef} style={{ position: "absolute", top: "39%", height: "22%", left: "50%", marginLeft: "calc(min(86vw, 660px) / -2)", width: "min(86vw, 660px)" }}>
                <svg width="100%" height="100%" viewBox="0 0 1200 200" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="wave-grad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="200">
                      <stop offset="30%" stopColor="#4ADE80" />
                      <stop offset="70%" stopColor="#FFFFFF" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,100 C100,40 200,160 320,100 C420,50 480,150 560,100 C620,65 660,135 720,100 C820,45 900,155 1000,100 C1080,60 1140,120 1200,100"
                    fill="none" stroke="url(#wave-grad)" strokeWidth="5" strokeLinecap="round" vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>
              <div ref={pctRef} style={{
                position: "absolute", top: "63.5%", left: 0, right: 0, textAlign: "center",
                fontFamily: MONO, fontSize: ".6rem", letterSpacing: ".2em", textTransform: "uppercase", color: "rgba(255,255,255,0.6)",
              }}>
                Loading 0%
              </div>
            </div>

            <div ref={logoRef} style={{
              position: "absolute", top: "50%", left: "50%",
              width: 92, height: 92, borderRadius: "50%", background: "#ffffff",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <img src={mvLogo} alt="Moneyview logo" style={{ width: 54, height: 54, objectFit: "contain" }} />
            </div>

            <div ref={titleRef} style={{ position: "absolute", top: "50%", left: 0, right: 0, marginTop: -44, textAlign: "center", padding: "0 20px" }}>
              <h2 style={{ fontFamily: ARRAY, fontWeight: 600, fontSize: "clamp(2.2rem,8vw,6rem)", letterSpacing: ".04em", textTransform: "uppercase", color: "#F9F9F7", lineHeight: 1.05 }}>
                Moneyview
              </h2>
              <div style={{ fontFamily: NIPPO, fontWeight: 300, fontSize: "1.05rem", color: "#c8d8cc", marginTop: 14 }}>{ROLE}</div>
              <div style={{ fontFamily: MONO, fontSize: ".66rem", letterSpacing: ".14em", textTransform: "uppercase", color: "#a8c0b0", marginTop: 10 }}>{PERIOD}</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Everything built there, continuing inside the opened box ── */}
      <div style={{ background: GREEN, padding: "40px var(--gut) 120px", marginTop: -1, "--gut": "clamp(16px,5vw,48px)" }}>
        <div style={{ maxWidth: 980, margin: "0 auto" }}>

          <div className="work-in" style={{ maxWidth: 680, margin: "0 auto" }}>
            <h3 style={{ fontFamily: ARRAY, fontWeight: 600, fontSize: "clamp(1.4rem,3vw,2rem)", letterSpacing: ".03em", textTransform: "uppercase", color: "#F9F9F7", marginBottom: 18 }}>
              {ORIGIN_STORY.heading}
            </h3>
            <p style={{ fontFamily: NIPPO, fontWeight: 300, fontSize: "1.02rem", color: "#c8d8cc", lineHeight: 1.85 }}>{ORIGIN_STORY.body}</p>
          </div>

          {/* Prima */}
          <Chapter title="Prima" note="The AI research platform I built for the Consumer Insights team." />
          <Card>
            <div style={{ ...autoGrid(220), gap: 32, paddingBottom: 36, marginBottom: 36, borderBottom: "1px solid #E2DFD7" }}>
              {PRIMA_ENTRY.impact.map(i => (
                <div key={i.n}>
                  <div style={{ fontFamily: ARRAY, fontWeight: 600, fontSize: "clamp(2.4rem,5vw,3.4rem)", color: "#9333EA", lineHeight: 1, marginBottom: 12 }}>{i.n}</div>
                  <p style={{ ...bodyText, fontSize: ".95rem", lineHeight: 1.65 }}>{i.t}</p>
                </div>
              ))}
            </div>
            <div style={{ ...autoGrid(320), gap: 36 }}>
              <div><SectionLabel text="Problem" /><p style={bodyText}>{PRIMA_ENTRY.problem}</p></div>
              <div><SectionLabel text="Solution" /><p style={bodyText}>{PRIMA_ENTRY.solution}</p></div>
            </div>
            <div style={{ margin: "40px 0 32px" }}>
              <SectionLabel text="Architecture" />
              <div style={{ border: "1px solid #E2DFD7", borderRadius: 8, padding: "24px 16px", overflowX: "auto" }}>
                <div style={{ minWidth: 640 }}><PrimaDiagram /></div>
              </div>
            </div>
            <SectionLabel text="Technique" />
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {PRIMA_ENTRY.techniques.map(t => (
                <span key={t} style={{ fontFamily: MONO, fontSize: ".6rem", letterSpacing: ".08em", textTransform: "uppercase", color: "#555", border: "1px solid #DDD9CF", padding: "5px 11px", borderRadius: 5 }}>{t}</span>
              ))}
            </div>
          </Card>

          {plain && <>
            <Chapter title="AI Agents" note="Voice agents, transcript analysis and research automation." />
            <div style={{ display: "grid", gap: 24 }}>
              {VOICE_AGENT_ENTRIES.map(e => <EntryCard key={e.name} e={e} />)}
            </div>
            <Chapter title="Analytics" note="Four dashboards across Consumer Insights, Support and Lending." />
            <div style={{ ...autoGrid(380), gap: 24 }}>
              {ANALYTICS_ENTRIES.map(e => <EntryCard key={e.name} e={e} />)}
            </div>
          </>}
        </div>

        {!plain && <BuildsWheel items={BUILDS} />}

        <div style={{ maxWidth: 980, margin: "0 auto" }}>
          <p className="work-in" style={{ maxWidth: 680, margin: "64px auto 0", fontFamily: NIPPO, fontWeight: 300, fontSize: "1.02rem", color: "#c8d8cc", lineHeight: 1.85 }}>
            {RESEARCH_LINE}
          </p>
        </div>
      </div>
    </section>
  );
}
