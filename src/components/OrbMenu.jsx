/* src/components/OrbMenu.jsx */

import { useState, useEffect, useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePlain } from "./scroll";

gsap.registerPlugin(ScrollTrigger);

const NAV_ITEMS = [
  { label: "Journey",    href: "#journey" },
  { label: "Work",       href: "#work" },
  { label: "Thoughts",   href: "#writing" },
  { label: "Projects",   href: "#projects" },
  { label: "Frames",     href: "#frames" },
  { label: "Resume",     href: "/resume.pdf" },
];
const SOCIALS = [
  { l: "LinkedIn", h: "https://www.linkedin.com/in/bulusu-sathvik/" },
  { l: "GitHub",   h: "https://github.com/SathvikBulusu" },
  { l: "Email",    h: "mailto:bulususathvik7890@gmail.com" },
];

/* Five gems in a row: [PINK]—[blue]—[yellow]—[blue]—[PINK]. The two pairs turn
   in opposite directions forever; the centre never moves. */

/* ── SIZE ── */
const ORB_CAM_Z  = 5.4;

/* ── SHAPE AND COLOUR — from Sathvik's own drawings (step1, step2):
   tall pink pair outside, blue pair inside, yellow centre that stays still,
   dark outlines, and lines joining the pink tips to the blue tips. ── */
const PINK = { r: 0.34, h: 1.18, x: 1.22, color: "#F8CACB" };
const BLUE = { r: 0.27, h: 0.62, x: 0.58, color: "#AFD6FC" };
const GOLD = { r: 0.19, h: 0.24, color: "#FBEB9A" };

/* ── CONTINUOUS ROTATION SPEEDS (rad/sec) — never bounces, always spins ── */
const SPEED_PINK = 0.65;    /* outer pair, down to up */
const SPEED_BLUE = -0.65;   /* inner pair, up to down */

/* ─── Bipyramid builder — two 4-sided cones joined at a shared belt ───
   This is a REAL 3D gem shape (like the diamond emoji), not a flat plane. */
function useGem({ r, h, color }) {
  return useMemo(() => {
    const geo = new THREE.OctahedronGeometry(1, 0);
    geo.scale(r, h, r);
    return {
      geo,
      edges: new THREE.EdgesGeometry(geo),
      mat: new THREE.MeshStandardMaterial({ color, metalness: 0, roughness: 0.55, flatShading: true }),
    };
  }, [r, h, color]);
}

function Gem({ gem, x = 0, line, innerRef }) {
  return (
    <group ref={innerRef} position={[x, 0, 0]}>
      <mesh geometry={gem.geo} material={gem.mat} />
      <lineSegments geometry={gem.edges} material={line} />
    </group>
  );
}

/* ── Scene ── */
function OrbScene({ active, onDark }) {
  const pink = useGem(PINK), blue = useGem(BLUE), gold = useGem(GOLD);
  const refs = useRef([]);
  const angle = useRef({ p: 0, b: 0 });
  const line = useMemo(() => new THREE.LineBasicMaterial({ color: "#1b1b1f" }), []);
  const strings = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(24), 3));
    return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: "#1b1b1f" }));
  }, []);
  useEffect(() => { strings.material.color.set(onDark ? "#F9F9F7" : "#1b1b1f"); }, [onDark, strings]);

  useFrame((_, delta) => {
    const a = angle.current, d = Math.min(delta, 0.05) * (active ? 1.9 : 1);
    a.p += d * SPEED_PINK; a.b += d * SPEED_BLUE;
    refs.current.forEach((g, i) => { if (g) g.rotation.x = i < 2 ? a.p : a.b; });
    /* Four strings: pink tip to blue tip, top and bottom, left and right */
    const pos = strings.geometry.attributes.position;
    let i = 0;
    [-1, 1].forEach(side => [1, -1].forEach(end => {
      pos.setXYZ(i++, side * PINK.x, end * PINK.h * Math.cos(a.p), end * PINK.h * Math.sin(a.p));
      pos.setXYZ(i++, side * BLUE.x, end * BLUE.h * Math.cos(a.b), end * BLUE.h * Math.sin(a.b));
    }));
    pos.needsUpdate = true;
  });

  return (
    <>
      <ambientLight intensity={2.1} />
      <directionalLight position={[2, 3, 5]} intensity={1.5} />
      <Gem gem={pink} x={-PINK.x} line={line} innerRef={el => refs.current[0] = el} />
      <Gem gem={pink} x={PINK.x} line={line} innerRef={el => refs.current[1] = el} />
      <Gem gem={blue} x={-BLUE.x} line={line} innerRef={el => refs.current[2] = el} />
      <Gem gem={blue} x={BLUE.x} line={line} innerRef={el => refs.current[3] = el} />
      <Gem gem={gold} line={line} />
      <primitive object={strings} frustumCulled={false} />
    </>
  );
}

function OrbCanvas({ active, onDark }) {
  return (
    <Canvas
      camera={{ position: [0, 0, ORB_CAM_Z], fov: 38 }}
      style={{ width: "100%", height: "100%", display: "block" }}
      gl={{ alpha: true, antialias: true }}
      /* Measure layout size, not the on-screen size: the entrance animation scales
         the orb up, and measuring mid-animation left it at 60% until a scroll. */
      resize={{ offsetSize: true }}
    >
      <OrbScene active={active} onDark={onDark} />
    </Canvas>
  );
}

/* ─────────────────────────────────────────────────────────────
   OrbMenu — popup shell unchanged
───────────────────────────────────────────────────────────── */
export default function OrbMenu() {
  const [open, setOpen] = useState(false);
  const [onDark, setOnDark] = useState(false);
  const plain = usePlain();

  const wrapRef  = useRef(null);
  const orbRef   = useRef(null);
  const popupRef = useRef(null);
  const closeTimer = useRef(null);

  /* Mouse: opens on hover, closes shortly after leaving (the delay lets the
     pointer cross the gap to the popup). Touch and keyboard toggle it. */
  const onEnter = e => { if (e.pointerType !== "mouse") return; clearTimeout(closeTimer.current); setOpen(true); };
  const onLeave = e => { if (e.pointerType !== "mouse") return; closeTimer.current = setTimeout(() => setOpen(false), 220); };
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  useEffect(() => {
    gsap.fromTo(orbRef.current,
      { opacity: 0, scale: 0.6, y: 16 },
      { opacity: 1, scale: 1, y: 0, duration: 1.0, delay: 2.8, ease: "back.out(1.6)" }
    );
  }, []);

  /* The label turns light while the green Moneyview screen is behind it */
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const st = ScrollTrigger.create({
      trigger: "#work",
      start: still ? "top 85%" : "top -165%",
      end: "bottom 85%",
      onToggle: self => setOnDark(self.isActive),
    });
    return () => st.kill();
  }, []);

  /* The same for any other dark section, marked with data-dark (its value is
     the scroll start, for sections that only turn dark part of the way) */
  const [inDark, setInDark] = useState(false);
  useEffect(() => {
    const on = new Set();
    const sts = [...document.querySelectorAll("[data-dark]")].map(el => ScrollTrigger.create({
      trigger: el, start: el.dataset.dark.startsWith("top") ? el.dataset.dark : "top 85%", end: "bottom 85%",
      onToggle: self => { on[self.isActive ? "add" : "delete"](el); setInDark(on.size > 0); },
    }));
    return () => sts.forEach(t => t.kill());
  }, [plain]);

  /* Phones: the orb steps aside while reading down, and returns on scroll up */
  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: self => {
        const hide = window.innerWidth <= 640 && self.direction === 1 && self.scroll() > 200 && self.progress < 0.995;
        wrapRef.current.classList.toggle("orb-away", hide);
        if (hide) setOpen(false);
      },
    });
    return () => st.kill();
  }, []);
  const dark = onDark || inDark;

  useEffect(() => {
    const el = popupRef.current;
    if (!el) return;
    if (open) {
      gsap.set(el.querySelectorAll(".orb-nav"), { opacity: 0, x: 8 });
      gsap.to(el, {
        autoAlpha: 1, y: 0, scale: 1,
        duration: 0.32, ease: "back.out(1.5)",
        onStart: () => { el.style.pointerEvents = "auto"; },
      });
      gsap.to(el.querySelectorAll(".orb-nav"), {
        opacity: 1, x: 0, duration: 0.28, stagger: 0.05, delay: 0.08, ease: "power2.out",
      });
    } else {
      gsap.to(el, {
        autoAlpha: 0, y: 10, scale: 0.95,
        duration: 0.22, ease: "power2.in",
        onComplete: () => { el.style.pointerEvents = "none"; },
      });
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handle = e => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [open]);

  return (
    <div
      ref={wrapRef}
      className="orb-wrap"
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      style={{ pointerEvents: "none",
        position: "fixed", bottom: 80, right: 28, zIndex: 800,
        display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8,
      }}
    >
      <div
        ref={popupRef}
        style={{
          background: "rgba(5,5,9,0.96)",
          backdropFilter: "blur(28px)", WebkitBackdropFilter: "blur(28px)",
          borderRadius: 18,
          border: "1px solid rgba(224,184,136,0.20)",
          padding: "20px 24px 16px",
          minWidth: 172,
          opacity: 0, visibility: "hidden", pointerEvents: "none",
          transform: "translateY(10px) scale(0.95)",
          boxShadow: "0 24px 64px rgba(0,0,0,0.7), 0 0 48px rgba(224,184,136,0.10), inset 0 1px 0 rgba(255,255,255,0.04)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", marginBottom: 16 }}>
          {NAV_ITEMS.map(({ label, href }) => {
            const external = href.startsWith("/resume") || href.startsWith("http");
            return (
            <a key={label} href={href} className="orb-nav"
              onClick={() => setOpen(false)}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              style={{ fontFamily:"'Array',monospace", fontSize:"1.05rem", letterSpacing:".04em", textTransform:"uppercase", color:"#F9F9F7", textDecoration:"none", padding:"5px 0", display:"block", transition:"color .16s" }}
              onMouseEnter={e => e.currentTarget.style.color = "#7FA0E8"}
              onMouseLeave={e => e.currentTarget.style.color = "#F9F9F7"}
            >{label}</a>
            );
          })}
        </div>
        <div style={{ height: 1, background: "rgba(255,255,255,0.07)", marginBottom: 14 }} />
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
          {SOCIALS.map(({ l, h }) => (
            <a key={l} href={h} target="_blank" rel="noopener noreferrer" className="orb-nav"
              style={{ fontFamily:"'Space Mono',monospace", fontSize:".5rem", letterSpacing:".14em", textTransform:"uppercase", color:"#444", textDecoration:"none", transition:"color .16s" }}
              onMouseEnter={e => e.currentTarget.style.color = "#F9F9F7"}
              onMouseLeave={e => e.currentTarget.style.color = "#444"}
            >{l}</a>
          ))}
        </div>
      </div>

      <div
        ref={orbRef}
        role="button" tabIndex={0} aria-label="Menu" aria-expanded={open}
        onClick={e => { if (e.nativeEvent.pointerType !== "mouse") setOpen(o => !o); }}
        onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(o => !o); } if (e.key === "Escape") setOpen(false); }}
        style={{ pointerEvents: "auto",
          opacity: 0, cursor: "pointer",
          display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
          filter: `drop-shadow(0 0 ${open ? 20 : 9}px rgba(175,190,252,${open ? 0.6 : 0.35}))`,
          transition: "filter .4s ease",
        }}
      >
        <div className="orb-canvas"><OrbCanvas active={open} onDark={dark} /></div>
        <span style={{
          fontFamily: "'Space Mono',monospace", fontSize: ".62rem",
          letterSpacing: ".22em", textTransform: "uppercase",
          color: open ? "#7FA0E8" : dark ? "#F9F9F7" : "#555", transition: "color .3s",
        }}>
          menu
        </span>
      </div>
    </div>
  );
}