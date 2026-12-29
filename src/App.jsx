/* src/App.jsx */

import { useState, useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis, useGsapReveal } from "./components/LenisProvider";
import OrbMenu   from "./components/OrbMenu";
import Skills    from "./components/Skills";
import Work      from "./components/Work";
import Writing   from "./components/Writing";
import Projects  from "./components/Projects";
import Frames     from "./components/Frames";
import LocationBox       from "./components/LocationBox";
import Footer    from "./components/Footer";
import RootStage from "./components/RootStage";
import { scrub, usePlain } from "./components/scroll";

/* The front page: one question asked of each thing I love, going down to the root */
const QUESTIONS = [
  "Why do games keep us up all night?",
  "Why does some tech feel like magic?",
  "Why do some businesses last?",
  "Why do good products feel obvious?",
];

/* Snow flakes for loader — fixed at module level */
const SNOW = Array.from({ length: 38 }, (_, i) => ({
  left:    `${(i * 2.7 + Math.sin(i) * 8 + 50) % 100}%`,
  size:    Math.max(1.5, (i % 3) + 1.5),
  dur:     `${4 + (i % 5)}s`,
  delay:   `${(i * 0.22) % 3.5}s`,
  drift:   `${(i % 2 === 0 ? 1 : -1) * ((i % 12) + 6)}px`,
  opacity: 0.25 + (i % 4) * 0.12,
}));

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&display=swap');
@font-face{font-family:'Array';src:url('/fonts/Array-SemiboldWide.otf') format('opentype');font-weight:600;font-display:swap;}
@font-face{font-family:'Nippo';src:url('/fonts/Nippo-Light.otf') format('opentype');font-weight:300 400;font-display:swap;}
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box;}
html.lenis{height:auto;}
.lenis.lenis-smooth{scroll-behavior:auto!important;}
body{background:#F9F9F7;color:#0A0A0B;font-family:'Nippo','Helvetica Neue',sans-serif;font-weight:300;overflow-x:hidden;}
body::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:2;opacity:0.035;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");}

/* ── Loader ── */
.ld{position:fixed;inset:0;background:#0A0A0B;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;transition:opacity .65s ease;overflow:hidden;}
.ld.out{opacity:0;pointer-events:none;}
.ld-mark{font-family:'Array',monospace;font-size:2rem;letter-spacing:.15em;text-transform:uppercase;color:#F9F9F7;opacity:0;transition:opacity .5s;position:relative;z-index:2;}
.ld-mark.in{opacity:1;}
.ld-bar-wrap{width:80px;height:1px;background:#222;margin-top:32px;overflow:hidden;opacity:0;transition:opacity .3s .25s;position:relative;z-index:2;}
.ld-bar-wrap.in{opacity:1;}
.ld-bar{height:100%;background:#F9F9F7;width:0;transition:width 2s cubic-bezier(.4,0,.2,1) .45s;}
.ld-bar.in{width:100%;}

/* ── Snow ── */
@keyframes snowfall{
  0%  {transform:translateY(-12px) translateX(0);opacity:0;}
  8%  {opacity:var(--snow-op);}
  92% {opacity:var(--snow-op);}
  100%{transform:translateY(calc(100vh + 12px)) translateX(var(--drift));opacity:0;}
}
.snow{position:absolute;border-radius:50%;background:#ffffff;pointer-events:none;animation:snowfall var(--dur) var(--delay) linear infinite;top:0;z-index:1;}

/* ── Cursor pill ── */
.cpill{position:fixed;top:0;left:0;pointer-events:none;z-index:9998;background:#0A0A0B;color:#F9F9F7;padding:5px 13px;border-radius:100px;font-family:'Space Mono',monospace;font-size:.5rem;letter-spacing:.12em;text-transform:uppercase;white-space:nowrap;opacity:0;transition:opacity .15s;}

/* ── Front page: paper above the ground line, black below it ── */
.hero{position:relative;background:linear-gradient(#F9F9F7 100vh,#0A0A0B 100vh);background:linear-gradient(#F9F9F7 100svh,#0A0A0B 100svh);}
.root-canvas{position:sticky;top:0;display:block;width:100%;height:100vh;height:100svh;margin-bottom:-100vh;margin-bottom:-100svh;pointer-events:none;}
.hero-first{position:relative;height:100vh;height:100svh;min-height:480px;}
.hero-love,.ask p,.root-end h2,.root-end p{text-wrap:balance;}
.hero-love{position:absolute;top:max(13vh,112px);left:0;right:0;padding:0 24px;text-align:center;font-size:clamp(1.1rem,1.75vw,1.5rem);line-height:1.5;color:#0A0A0B;}
.hero-why{position:absolute;top:41%;left:0;right:0;transform:translateY(-50%);text-align:center;font-family:'Array',monospace;font-weight:600;font-size:min(24vw,300px);line-height:1;}
.ask{min-height:82vh;display:flex;align-items:center;padding:0 max(48px,calc((100vw - 1240px)/2));}
.ask.right{justify-content:flex-end;}
.ask p{position:relative;width:min(50vw,640px);font-family:'Array',monospace;font-weight:600;font-size:clamp(1.55rem,3.7vw,3.4rem);line-height:1.16;color:#F9F9F7;}
.root-end{min-height:100vh;min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:8vh 24px;color:#F9F9F7;}
.root-gem{width:100%;height:36vh;}
.root-end h2{position:relative;margin-top:5vh;max-width:18em;font-family:'Array',monospace;font-weight:600;font-size:clamp(1.55rem,3.7vw,3.4rem);line-height:1.16;}
.root-end p{position:relative;margin-top:22px;max-width:34em;font-size:clamp(1.05rem,1.5vw,1.3rem);line-height:1.6;color:#D9D8D2;}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;}

/* ── Shared section pieces ── */
.sec{background:#F9F9F7;padding:120px 48px;border-top:1px solid #ECEAE4;}
.sec-title{max-width:1400px;margin:0 auto 56px;font-family:'Array',monospace;font-weight:600;font-size:clamp(2rem,5vw,4rem);letter-spacing:.04em;text-transform:uppercase;color:#0A0A0B;line-height:1.05;}
.tags{display:flex;flex-wrap:wrap;gap:6px;}
.tags span{font-family:'Space Mono',monospace;font-size:.62rem;letter-spacing:.06em;text-transform:uppercase;border:1px solid currentColor;border-radius:5px;padding:5px 10px;opacity:.75;}

/* ── Moneyview: wheel of builds ── */
.wheel{position:relative;margin:80px calc(var(--gut)*-1) 0;}
.wheel-view{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden;}
.wheel-head{position:absolute;top:7vh;left:max(48px,calc((100vw - 1240px)/2));right:max(48px,calc((100vw - 1240px)/2));display:flex;align-items:baseline;z-index:3;}
.wheel-title{position:absolute;top:0;left:0;transform:translateY(-70%);font-family:'Array',monospace;font-weight:600;font-size:clamp(1.8rem,4.4vw,3.2rem);letter-spacing:.03em;text-transform:uppercase;color:#F9F9F7;transition:opacity .35s;white-space:nowrap;}
.wheel-count{font-family:'Space Mono',monospace;font-size:.75rem;color:#c8d8cc;}
.wheel-names{position:absolute;inset:0;-webkit-mask-image:linear-gradient(transparent 12%,#000 34%,#000 74%,transparent 98%);mask-image:linear-gradient(transparent 12%,#000 34%,#000 74%,transparent 98%);}
.wheel-name{position:absolute;top:0;left:0;transform-origin:0 50%;white-space:nowrap;font-family:'Array',monospace;font-weight:600;font-size:clamp(1.05rem,1.75vw,1.6rem);text-transform:uppercase;color:#F9F9F7;will-change:transform;}
.wheel-pointer{position:absolute;top:53%;left:max(48px,calc((100vw - 1240px)/2));width:38px;height:2px;background:#F9F9F7;}
.wheel-panels{position:absolute;top:18vh;bottom:8vh;right:max(215px,calc((100vw - 1240px)/2));width:min(43vw,640px);perspective:1200px;}
.wheel-panel{position:absolute;left:0;right:0;top:50%;translate:0 -50%;background:#F9F9F7;border-radius:16px;padding:clamp(20px,2.8vw,40px);box-shadow:0 24px 60px rgba(0,0,0,.28);opacity:0;will-change:transform,opacity;}
.wheel-panel h4{font-family:'Array',monospace;font-weight:600;font-size:1.35rem;text-transform:uppercase;line-height:1.2;margin-bottom:18px;color:#0A0A0B;}
.wheel-panel h5{font-family:'Space Mono',monospace;font-size:.68rem;font-weight:700;color:#0F3D2A;margin-bottom:5px;}
.wheel-panel p{font-size:1rem;line-height:1.6;color:#333;margin-bottom:16px;}
.wheel-panel p:last-child{margin-bottom:0;}

/* ── Projects: Mirror ── */
.mirror{height:260vh;position:relative;background:#060608;color:#F9F9F7;}
.mirror-view{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;}
.mirror-label{position:absolute;top:9vh;left:48px;font-family:'Array',monospace;font-weight:600;font-size:clamp(1.5rem,3vw,2.4rem);text-transform:uppercase;}
.mirror-word{font-family:'Array',monospace;font-weight:600;font-size:min(17.5vw,300px);line-height:.86;text-transform:uppercase;will-change:transform;}
.mirror-low{color:#A99BFF;transform:scaleY(-1);-webkit-mask-image:linear-gradient(transparent 12%,rgba(0,0,0,.75));mask-image:linear-gradient(transparent 12%,rgba(0,0,0,.75));}
.mirror-line{width:88vw;height:1px;background:#F9F9F7;margin:6px 0;}
.mirror-copy{text-align:center;padding:0 24px;margin-top:-1vh;}
.mirror-copy p{font-size:clamp(1.15rem,2vw,1.6rem);line-height:1.5;max-width:34ch;margin:0 auto 18px;}
.mirror-copy span{font-family:'Space Mono',monospace;font-size:.72rem;color:#b9b9c4;}
.mirror.plain{height:auto;}
.mirror.plain .mirror-view{position:relative;height:auto;padding:130px 0 90px;}

/* ── Skills: cylinder of words ── */
.skills{position:relative;background:#F9F9F7;border-top:1px solid #ECEAE4;}
.skills-view{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden;perspective:1100px;}
.skills-head{position:absolute;top:8vh;left:48px;right:48px;display:flex;justify-content:space-between;align-items:baseline;gap:20px;z-index:2;}
.skills-head .sec-title{margin:0;}
.skills-group{font-family:'Space Mono',monospace;font-size:.8rem;color:#7E22CE;text-align:right;}
.cyl{list-style:none;position:absolute;inset:0;top:10vh;transform-style:preserve-3d;}
.cyl li{position:absolute;top:50%;left:50%;white-space:nowrap;font-family:'Array',monospace;font-weight:600;font-size:min(9vh,9.5vw,calc(118vw/var(--len)));line-height:1;text-transform:uppercase;color:#0A0A0B;backface-visibility:hidden;will-change:transform;}
.skills-plain{max-width:1400px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:40px 36px;}
.skills-plain h3{font-size:1rem;margin-bottom:14px;}

/* ── Writing: titles shift at the centre ── */
.month{max-width:1400px;margin:0 auto;display:flex;flex-wrap:wrap;gap:8px 48px;padding:30px 0;border-top:1px solid #DDD9CF;}
.month h3{width:120px;padding-top:20px;font-family:'Space Mono',monospace;font-weight:700;font-size:.72rem;color:#555;}
.month>div{flex:1 1 280px;min-width:0;}
.post{display:block;font-weight:300;font-size:clamp(1.25rem,2.6vw,2.1rem);line-height:1.3;color:#0A0A0B;text-decoration:none;padding:16px 24px 16px 0;}

/* ── Frames grid + orb size ── */
.frames-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:20px;max-width:1400px;margin:0 auto;}
.orb-canvas{width:175px;height:175px;}
.orb-wrap{transition:opacity .35s,transform .35s;}
.orb-away{opacity:0;transform:translateY(30px);}
.orb-away *{pointer-events:none!important;}

.rv{opacity:0;}

/* ═══════════════════ MOBILE RESPONSIVE ═══════════════════ */
@media(max-width:899px){
  /* Wheel on top, the open story below it */
  .wheel-head{top:7vh;left:20px;right:20px;}
  .wheel-names{bottom:auto;height:36vh;-webkit-mask-image:linear-gradient(transparent 28%,#000 50%,#000 78%,transparent 99%);mask-image:linear-gradient(transparent 28%,#000 50%,#000 78%,transparent 99%);}
  .wheel-pointer{top:calc(23.5vh);left:20px;width:24px;}
  .wheel-panels{top:37vh;bottom:auto;left:16px;right:16px;width:auto;}
  .wheel-panel{top:0;translate:none;padding:20px;}
  .wheel-panel h4{font-size:1.1rem;margin-bottom:12px;}
  .wheel-panel p{font-size:min(.95rem,1.95vh);line-height:1.45;margin-bottom:10px;}
}
@media(max-width:640px){
  /* OrbMenu — move closer to edge on mobile */
  .orb-wrap{bottom:12px!important;right:10px!important;}
  .orb-canvas{width:110px;height:110px;}
  .hero-bar{top:26px!important;left:20px!important;right:20px!important;}
  .hero-love{top:23%;}
  .ask{padding:0 20px;min-height:74vh;}
  .ask p{width:66vw;}
  .skills-head{left:20px;right:20px;display:block;}
  .skills-group{text-align:left;margin-top:10px;}
  .mirror-label{left:20px;}
  .mirror-word{font-size:21vw;}
  .mirror-copy{margin-top:22px;}
  /* Section padding */
  .sec,section#frames{
    padding-left:20px!important;padding-right:20px!important;
    padding-top:72px!important;padding-bottom:60px!important;
  }
  /* Frames: 2 → 1 column */
  .frames-grid{grid-template-columns:1fr;}
  /* Hide location box on mobile (too small to interact with) */
  .loc-wrap{display:none!important;}
}
`;

/* ── Hooks ── */
function useIST() {
  const [t, setT] = useState("");
  useEffect(() => {
    const fmt = () => setT(new Date().toLocaleTimeString("en-IN", { timeZone:"Asia/Kolkata", hour:"2-digit", minute:"2-digit", hour12:true }));
    fmt(); const id = setInterval(fmt, 30000); return () => clearInterval(id);
  }, []);
  return t;
}

/* Real visitor count from Redis. A browser counts as a visitor once, and as a
   visit once per tab session, so refreshing does not inflate either number.
   If the counter is unreachable, nothing is shown. */
function useViews() {
  const [v, setV] = useState(null);
  useEffect(() => {
    const read = (store, k) => { try { return store.getItem(k); } catch { return null; } };
    const save = (store, k) => { try { store.setItem(k, "1"); } catch {} };
    const isNew   = !read(localStorage, "at23_seen");
    const counted = !isNew && read(sessionStorage, "at23_visit");
    fetch("/api/visitors", counted ? {} : {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isNew }),
    })
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(d => {
        save(localStorage, "at23_seen"); save(sessionStorage, "at23_visit");
        if (d.visitors > 0) setV(d.visitors);
      })
      .catch(() => {});
  }, []);
  return v;
}

/* ── CursorPill ── */
function CursorPill() {
  const ref = useRef(null);
  useEffect(() => {
    const pill = ref.current;
    const onMove = e => { if (pill) pill.style.transform = `translate(${e.clientX+14}px,${e.clientY+10}px)`; };
    const onOver = e => { const el = e.target.closest("[data-cursor]"); const lbl = el?.getAttribute("data-cursor") || ""; if (pill) { pill.style.opacity = lbl ? "1" : "0"; pill.textContent = lbl; } };
    window.addEventListener("mousemove", onMove); document.addEventListener("mouseover", onOver);
    return () => { window.removeEventListener("mousemove", onMove); document.removeEventListener("mouseover", onOver); };
  }, []);
  return <div ref={ref} className="cpill" />;
}

/* ── Loader with snow ── */
function Loader({ phase }) {
  const a = phase === "active" || phase === "fadeout";
  return (
    <div className={`ld${phase === "fadeout" ? " out" : ""}`}>
      {/* Snow particles */}
      {SNOW.map((f, i) => (
        <div
          key={i}
          className="snow"
          style={{
            left: f.left,
            width: f.size,
            height: f.size,
            "--dur": f.dur,
            "--delay": f.delay,
            "--drift": f.drift,
            "--snow-op": f.opacity,
          }}
        />
      ))}
      <div className={`ld-mark${a ? " in" : ""}`}>AT23</div>
      <div className={`ld-bar-wrap${a ? " in" : ""}`}>
        <div className={`ld-bar${a ? " in" : ""}`} />
      </div>
    </div>
  );
}

/* ── Front page ──
   WHY? on the landing, then the roots lead down through four questions to the
   one thing they share. The drawing is RootStage; the words are plain HTML
   that brightens as it scrolls in. */
function Hero({ show }) {
  const time = useIST(); const views = useViews(); const plain = usePlain();
  const section = useRef(null);

  useEffect(() => {
    if (plain) return;
    const stops = [...section.current.querySelectorAll("[data-words]")].map(el => {
      const words = [...el.children];
      return scrub(el, p => words.forEach((w, i) => { w.style.opacity = 0.16 + 0.84 * Math.min(1, Math.max(0, p * (words.length + 2) - i) / 3); }),
        el.tagName === "H2" ? { start: "top 98%", end: "top 70%" } : { start: "top 88%", end: "top 52%" });
    });
    return () => stops.forEach(f => f());
  }, [plain]);

  const words = text => text.split(" ").flatMap((w, i) => [i ? " " : "", <span key={i}>{w}</span>]);
  const mono = { fontFamily:"'Space Mono',monospace", fontSize:".72rem", color:"#555", lineHeight:1.7 };

  return (
    <section className="hero" id="hero" ref={section} key={plain ? "plain" : "stage"}>
      {!plain && <RootStage word="WHY?" section={section} active={show} />}

      <div className="hero-first">
        <div className="hero-bar" style={{ position:"absolute", top:40, left:48, right:48, display:"flex", justifyContent:"space-between", alignItems:"flex-start", zIndex:3 }}>
          <div>
            <div style={{ fontFamily:"'Array',monospace", fontSize:"2.4rem", letterSpacing:".12em", color:"#0A0A0B", lineHeight:1, marginBottom:8 }}>AT23</div>
            <div style={mono}>Sathvik Bulusu</div>
            {views && <div style={mono}>{views.toLocaleString()} {views === 1 ? "visitor" : "visitors"}</div>}
          </div>
          <div style={{ ...mono, textAlign:"right" }}>Bangalore<br />{time}</div>
        </div>

        <p className="hero-love">I love games, tech, business and good products.</p>
        <h1 className={plain ? "hero-why" : "sr"}>Why?</h1>

        <div style={{ position:"absolute", bottom:28, left:"50%", transform:"translateX(-50%)", zIndex:3 }}>
          <span style={{ ...mono, color:"#0A0A0B", background:"#F9F9F7", padding:"4px 10px", whiteSpace:"nowrap" }}>Scroll to the root</span>
        </div>

        <div className="loc-wrap" style={{ position:"absolute", bottom:40, left:32, zIndex:3 }}>
          <LocationBox />
        </div>
      </div>

      <div data-dark="top 85%">
        {QUESTIONS.map((q, i) => (
          <div key={q} className={i % 2 ? "ask right" : "ask"} data-side={i % 2 ? "right" : "left"}>
            <p data-words="">{words(q)}</p>
          </div>
        ))}
        <div className="root-end">
          {!plain && <div className="root-gem" data-gem="" />}
          <h2 data-words="">{words("The future of products starts at the root.")}</h2>
          <p>I keep asking why until I get there. Then I build.</p>
        </div>
      </div>
    </section>
  );
}

/* ── App ── */
export default function App() {
  const [phase, setPhase] = useState("init");
  const [show,  setShow]  = useState(false);
  useLenis();
  useGsapReveal();

  /* Fonts change section heights, so re-measure scroll positions once loaded */
  useEffect(() => { document.fonts.ready.then(() => ScrollTrigger.refresh()); }, []);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("active"),  300);
    const t2 = setTimeout(() => setPhase("fadeout"), 2600);
    const t3 = setTimeout(() => setShow(true),       2900);
    const t4 = setTimeout(() => setPhase("done"),    3400);
    return () => [t1,t2,t3,t4].forEach(clearTimeout);
  }, []);

  return (
    <>
      <style>{CSS}</style>
      <CursorPill />
      {phase !== "done" && <Loader phase={phase} />}
      <div style={{ opacity:show ? 1 : 0, transition:"opacity .55s ease" }}>
        <OrbMenu />
        <Hero show={show} />
        <Work />
        <Projects />
        <Skills />
        <Writing />
        <Frames />
        <Footer />
      </div>
    </>
  );
}