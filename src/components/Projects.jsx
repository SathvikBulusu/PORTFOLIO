/* src/components/Projects.jsx */

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const ARRAY = "'Array', monospace";
const MONO  = "'Space Mono', monospace";

export default function Projects() {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const noteRef    = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(headingRef.current,
        { opacity: 0, y: 24 },
        {
          opacity: 1, y: 0, duration: 0.7, ease: "power2.out",
          scrollTrigger: { trigger: headingRef.current, start: "top 82%" },
        }
      );
      gsap.fromTo(noteRef.current,
        { opacity: 0 },
        {
          opacity: 1, duration: 0.6, ease: "power2.out", delay: 0.15,
          scrollTrigger: { trigger: noteRef.current, start: "top 82%" },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="projects" style={{
      background: "#F9F9F7", padding: "120px 56px 100px", borderTop: "1px solid #ECEAE4",
    }}>
      {/* Subtle outer container outline */}
      <div style={{
        maxWidth: 1400, margin: "0 auto",
        border: "1px solid rgba(10,10,11,0.15)",
        borderRadius: 14,
        padding: "72px 60px 80px",
        background: "linear-gradient(180deg, #FBFAF7 0%, #F5F3EE 100%)",
        boxShadow: "0 24px 60px rgba(10,10,11,0.08), 0 8px 20px rgba(10,10,11,0.04), inset 0 1px 0 rgba(255,255,255,0.8)",
        display: "flex", flexDirection: "column", alignItems: "center",
      }}>
        <div ref={headingRef} style={{ marginBottom: 64, textAlign: "center" }}>
          <div style={{ fontFamily: MONO, fontSize: ".6rem", letterSpacing: ".28em", textTransform: "uppercase", color: "#666", marginBottom: 10, fontWeight: 700 }}>
            Building
          </div>
          <div style={{ fontFamily: ARRAY, fontSize: "clamp(2.6rem,5.5vw,4.4rem)", letterSpacing: ".04em", textTransform: "uppercase", color: "#0A0A0B", lineHeight: 1 }}>
            Projects
          </div>
        </div>

        {/* Simple note — no empty boxes */}
        <div ref={noteRef} style={{
          fontFamily: MONO, fontSize: ".58rem", letterSpacing: ".22em",
          textTransform: "uppercase", color: "#999", fontWeight: 600,
          opacity: 0,
        }}>
          — More coming soon
        </div>
      </div>
    </section>
  );
}