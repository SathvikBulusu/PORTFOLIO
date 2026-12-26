/* src/App.jsx */

import { useState, useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis, useGsapReveal } from "./components/LenisProvider";
import OrbMenu   from "./components/OrbMenu";
import Journey, { Skills } from "./components/Journey";
import Work      from "./components/Work";
import Writing   from "./components/Writing";
import Projects  from "./components/Projects";
import Frames     from "./components/Frames";
import LocationBox       from "./components/LocationBox";
import Footer    from "./components/Footer";
import ParticleStage from "./components/ParticleStage";
import { scrub, ramp, usePlain } from "./components/scroll";

const BIO = "I turn messy human feedback into decisions. At Moneyview I built Prima, an AI platform that codes survey answers in minutes instead of days. Now I'm building Mirror, a consumer intelligence platform.";

const SQUARES = [
  { left:"16%", top:"33%", size:18, depth:1.2, fAmt:7,  fSpd:1.0, phase:0.0 },
  { left:"74%", top:"31%", size:16, depth:0.8, fAmt:5,  fSpd:0.9, phase:1.2 },
  { left:"14%", top:"58%", size:48, depth:0.5, fAmt:9,  fSpd:0.7, phase:2.1 },
  { left:"78%", top:"56%", size:16, depth:1.4, fAmt:6,  fSpd:1.1, phase:0.8 },
  { left:"46%", top:"22%", size:12, depth:1.0, fAmt:4,  fSpd:1.3, phase:1.6 },
  { left:"50%", top:"71%", size:12, depth:0.9, fAmt:8,  fSpd:0.8, phase:0.4 },
  { left:"6%",  top:"48%", size:10, depth:1.6, fAmt:5,  fSpd:1.2, phase:2.8 },
  { left:"90%", top:"46%", size:34, depth:0.6, fAmt:7,  fSpd:0.6, phase:1.9 },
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

/* ── Hero: a tall stage with a sticky screen ── */
.hero{height:420vh;position:relative;background:#060608;}
.hero.plain{height:auto;background:#F9F9F7;}
.hero-view{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden;background:#F9F9F7;}
.hero-first{position:absolute;inset:0;}
.hero-tag{position:absolute;top:calc(42% + clamp(48px,8vw,110px));left:0;right:0;text-align:center;padding:0 24px;z-index:3;font-weight:300;font-size:clamp(1.05rem,1.7vw,1.35rem);line-height:1.6;color:#444;}
.hero-name{position:absolute;top:42%;left:0;right:0;transform:translateY(-50%);text-align:center;font-family:'Array',monospace;font-weight:600;font-size:min(15vw,150px);color:#0A0A0B;}
.hero-bio{background:#060608;color:#F9F9F7;padding:96px 24px;}
.hero-bio p{max-width:820px;margin:0 auto;font-size:1.4rem;line-height:1.7;}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;}

/* ── Shared section pieces ── */
.sec{background:#F9F9F7;padding:120px 48px;border-top:1px solid #ECEAE4;}
.sec-title{max-width:1400px;margin:0 auto 56px;font-family:'Array',monospace;font-weight:600;font-size:clamp(2rem,5vw,4rem);letter-spacing:.04em;text-transform:uppercase;color:#0A0A0B;line-height:1.05;}
.tags{display:flex;flex-wrap:wrap;gap:6px;}
.tags span{font-family:'Space Mono',monospace;font-size:.62rem;letter-spacing:.06em;text-transform:uppercase;border:1px solid currentColor;border-radius:5px;padding:5px 10px;opacity:.75;}

/* ── Journey: cards stack as you scroll ── */
.eras{max-width:1400px;margin:0 auto;}
.era-slot{position:sticky;top:calc(14vh + var(--i)*14px);perspective:1400px;padding-bottom:9vh;}
.era{min-height:58vh;border-radius:20px;background:#fff;color:#0A0A0B;border:1px solid #E2DFD7;box-shadow:0 -14px 50px rgba(10,10,11,.09);padding:clamp(26px,4.5vw,64px);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);align-items:end;gap:36px;transform-origin:50% 0;will-change:transform;}
.era-slot:nth-child(2) .era{background:#F1EFE9;}
.era-slot:nth-child(3) .era{background:#DFDBFA;}
.era.now{background:#0A0A0B;color:#F9F9F7;border-color:#0A0A0B;}
.era-n{align-self:start;font-family:'Array',monospace;font-weight:600;font-size:clamp(5.5rem,20vw,18rem);line-height:.8;letter-spacing:-.02em;}
.era-when{font-family:'Space Mono',monospace;font-size:.78rem;letter-spacing:.1em;margin-bottom:14px;}
.era h3{font-family:'Array',monospace;font-weight:600;font-size:clamp(1.7rem,3.6vw,3rem);letter-spacing:.02em;text-transform:uppercase;line-height:1.05;margin-bottom:18px;}
.era p{font-size:1.1rem;line-height:1.65;margin-bottom:22px;max-width:52ch;}
.eras.plain .era-slot{position:static;padding-bottom:20px;}
.eras.plain .era{min-height:0;}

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
@keyframes cue{0%{transform:scaleY(0);transform-origin:top;}50%{transform:scaleY(1);transform-origin:top;}51%{transform-origin:bottom;}100%{transform:scaleY(0);transform-origin:bottom;}}
.cue{width:1px;height:44px;background:#0A0A0B;animation:cue 2.2s ease-in-out infinite;}
@media(prefers-reduced-motion:reduce){.cue{animation:none;}}

/* ── Frames grid + orb size ── */
.frames-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:20px;max-width:1400px;margin:0 auto;}
.orb-canvas{width:175px;height:175px;}
.orb-wrap{transition:opacity .35s,transform .35s;}
.orb-away{opacity:0;transform:translateY(30px);}
.orb-away *{pointer-events:none!important;}

/* ── Glassmorphic floating squares ── */
.gsq{position:absolute;background:rgba(255,255,255,0.72);border:1px solid rgba(10,10,11,0.10);backdrop-filter:blur(16px) saturate(130%);-webkit-backdrop-filter:blur(16px) saturate(130%);box-shadow:0 8px 32px rgba(0,0,0,0.08),0 2px 8px rgba(0,0,0,0.04),inset 0 1px 0 rgba(255,255,255,1),inset 0 -1px 0 rgba(0,0,0,0.03);will-change:transform;}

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
  .era-slot{top:calc(11vh + var(--i)*10px);padding-bottom:7vh;}
  .era{grid-template-columns:1fr;min-height:62vh;gap:20px;}
  .era-n{font-size:6.5rem;}
  .era p{font-size:1.02rem;line-height:1.55;}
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

/* ── FloatingSquares ── */
function FloatingSquares() {
  const refs = useRef([]); const mouse = useRef({ x:0, y:0 }); const curr = useRef({ x:0, y:0 });
  useEffect(() => {
    const onMove = e => { mouse.current = { x:(e.clientX/window.innerWidth-.5)*2, y:(e.clientY/window.innerHeight-.5)*2 }; };
    window.addEventListener("mousemove", onMove);
    let raf;
    const tick = t => {
      raf = requestAnimationFrame(tick);
      curr.current.x += (mouse.current.x - curr.current.x) * .04; curr.current.y += (mouse.current.y - curr.current.y) * .04;
      refs.current.forEach((el, i) => { if (!el) return; const sq = SQUARES[i]; const mx = curr.current.x*sq.depth*-16; const my = curr.current.y*sq.depth*-16; const fy = Math.sin(t*.001*sq.fSpd+sq.phase)*sq.fAmt; const fr = Math.sin(t*.0007*sq.fSpd+sq.phase)*1.2; el.style.transform = `translate(${mx}px,${my+fy}px) rotate(${fr}deg)`; });
    };
    tick(0);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("mousemove", onMove); };
  }, []);
  return (
    <div style={{ position:"absolute", inset:0, pointerEvents:"none", zIndex:1 }}>
      {SQUARES.map((sq, i) => (<div key={i} ref={el => refs.current[i] = el} className="gsq" style={{ left:sq.left, top:sq.top, width:sq.size, height:sq.size }} />))}
    </div>
  );
}

/* ── AmbientPhoto ── */
function AmbientPhoto() {
  const photoGlob = import.meta.glob("./photos/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}", { eager:true });
  const photos = Object.values(photoGlob).map(m => m.default);
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const onMove  = () => { el.style.opacity = "0.16"; el.style.filter = "blur(32px)"; };
    const onLeave = () => { el.style.opacity = "0.06"; el.style.filter = "blur(48px)"; };
    window.addEventListener("mousemove", onMove); window.addEventListener("mouseleave", onLeave);
    return () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseleave", onLeave); };
  }, []);
  if (!photos.length) return null;
  return (
    <img ref={ref} src={photos[0]} alt="" style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)", width:"60%", height:"60%", objectFit:"cover", opacity:0.06, filter:"blur(48px)", transition:"opacity .8s ease, filter .8s ease", pointerEvents:"none", zIndex:0 }} />
  );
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

/* ── Hero ──
   Scroll 1: the name breaks apart and the page turns black.
   Scroll 2: the bio forms out of particles. See ParticleStage. */
function Hero({ show }) {
  const time = useIST(); const views = useViews(); const plain = usePlain();
  const stage = useRef(null), view = useRef(null), first = useRef(null), progress = useRef(0);

  useEffect(() => {
    if (plain) return;
    return scrub(stage.current, p => {
      progress.current = p;
      const out = ramp(p, 0.01, 0.13), dark = ramp(p, 0.08, 0.2), mix = (a, b) => Math.round(a + (b - a) * dark);
      first.current.style.opacity = 1 - out;
      first.current.style.visibility = out === 1 ? "hidden" : "visible";
      first.current.style.transform = `scale(${1 + out * 0.12})`;
      view.current.style.backgroundColor = `rgb(${mix(249, 6)},${mix(249, 6)},${mix(247, 8)})`;
    });
  }, [plain]);

  return (
    <section className={plain ? "hero plain" : "hero"} id="hero" ref={stage} key={plain ? "plain" : "stage"} data-dark={plain ? undefined : "top -45%"}>
      <div className="hero-view" ref={view}>
        {!plain && <ParticleStage text={BIO} progress={progress} active={show} />}
        <h1 className={plain ? "hero-name" : "sr"}>SATHVIK</h1>
        <div className="hero-first" ref={first}>
          <AmbientPhoto />
          <FloatingSquares />
          <div className="hero-bar" style={{ position:"absolute", top:40, left:48, right:48, display:"flex", justifyContent:"space-between", alignItems:"flex-start", zIndex:3 }}>
            <div>
              <div style={{ fontFamily:"'Array',monospace", fontSize:"2.4rem", letterSpacing:".12em", textTransform:"uppercase", color:"#0A0A0B", lineHeight:1 }}>AT23</div>
              {views && <div style={{ fontFamily:"'Space Mono',monospace", fontSize:".62rem", letterSpacing:".12em", color:"#555", marginTop:7 }}>{views.toLocaleString()} {views === 1 ? "visitor" : "visitors"}</div>}
            </div>
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:".62rem", letterSpacing:".1em", color:"#555", textAlign:"right", lineHeight:1.7 }}>LOCAL TIME<br />{time} IST</div>
          </div>
          <p className="hero-tag">I build systems that simplify complex problems.</p>

          {/* Scroll cue */}
          <div style={{ position:"absolute", bottom:32, left:"50%", transform:"translateX(-50%)", display:"flex", flexDirection:"column", alignItems:"center", gap:12, zIndex:3 }}>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:".62rem", letterSpacing:".16em", color:"#555" }}>Scroll</span>
            <span className="cue" aria-hidden="true" />
          </div>

          {/* India location box — bottom-left */}
          <div className="loc-wrap" style={{ position: "absolute", bottom: 40, left: 32, zIndex: 3 }}>
            <LocationBox />
          </div>
        </div>
      </div>
      {plain ? <div className="hero-bio"><p>{BIO}</p></div> : <p className="sr">{BIO}</p>}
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
        <Journey />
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