/* src/components/Frames.jsx */

import { useRef, useState, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const photoGlob = import.meta.glob(
  "../photos/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}",
  { eager: true }
);
const PHOTOS = Object.values(photoGlob).map((m, i) => ({
  id: `p${i}`,
  src: m.default,
}));

const ARRAY = "'Array', monospace";
const MONO  = "'Space Mono', monospace";
const NIPPO = "'Nippo', sans-serif";

/* ─── Likes storage (localStorage = per-browser tracking) ───
   at23_liked  → Set of photoIds this browser has liked
   at23_counts → {id: count} aggregate (synced from KV on load)
*/
function loadUserLiked() {
  try { return new Set(JSON.parse(localStorage.getItem("at23_liked") || "[]")); }
  catch { return new Set(); }
}
function saveUserLiked(s) {
  try { localStorage.setItem("at23_liked", JSON.stringify([...s])); } catch {}
}
function loadCounts() {
  try { return JSON.parse(localStorage.getItem("at23_counts") || "{}"); }
  catch { return {}; }
}
function saveCounts(c) {
  try { localStorage.setItem("at23_counts", JSON.stringify(c)); } catch {}
}

/* Heart icon */
const Heart = ({ filled }) => (
  <svg width="14" height="14" viewBox="0 0 24 24"
    fill={filled ? "#e6396f" : "none"}
    stroke={filled ? "#e6396f" : "currentColor"} strokeWidth="2"
  >
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

export default function Frames() {
  const [likes,     setLikes]     = useState(loadCounts);
  const [userLiked, setUserLiked] = useState(loadUserLiked);

  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const gridRef    = useRef(null);

  /* Sync counts from KV on mount */
  useEffect(() => {
    if (!PHOTOS.length) return;
    const ids = PHOTOS.map(p => p.id).join(",");
    fetch(`/api/likes?ids=${ids}`)
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(data => {
        if (typeof data === "object" && !data.error) {
          setLikes(prev => ({ ...prev, ...data }));
          saveCounts({ ...loadCounts(), ...data });
        }
      })
      .catch(() => { /* use localStorage counts as fallback */ });
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(headingRef.current,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power2.out",
          scrollTrigger: { trigger: headingRef.current, start: "top 82%" } }
      );
      gsap.fromTo(gridRef.current?.querySelectorAll(".ftile"),
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.06, ease: "power2.out",
          scrollTrigger: { trigger: gridRef.current, start: "top 80%" } }
      );
      /* Each photo drifts inside its frame while it crosses the screen */
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gridRef.current.querySelectorAll(".ftile img").forEach(img => {
          gsap.fromTo(img, { yPercent: -9, scale: 1.2 }, { yPercent: 9, scale: 1.2, ease: "none",
            scrollTrigger: { trigger: img.parentNode, start: "top bottom", end: "bottom top", scrub: true } });
        });
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  /* Toggle: like if not liked, unlike if already liked. One like per browser. */
  const handleLike = async (id) => {
    const newUserLiked = new Set(userLiked);
    const isLiked = newUserLiked.has(id);
    const action = isLiked ? "unlike" : "like";

    /* Optimistic update */
    setLikes(prev => {
      const cur = prev[id] || 0;
      const next = { ...prev, [id]: isLiked ? Math.max(0, cur - 1) : cur + 1 };
      saveCounts(next);
      return next;
    });

    if (isLiked) newUserLiked.delete(id);
    else         newUserLiked.add(id);
    setUserLiked(new Set(newUserLiked));
    saveUserLiked(newUserLiked);

    /* Sync to KV (fails silently, localStorage covers it) */
    try {
      await fetch("/api/likes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ photoId: id, action }),
      });
    } catch {}
  };

  if (!PHOTOS.length) return null;

  return (
    <section ref={sectionRef} id="frames" style={{
      background: "#F9F9F7", padding: "120px 56px 100px",
      borderTop: "1px solid #ECEAE4",
    }}>
      <div ref={headingRef} style={{
        display: "flex", justifyContent: "space-between", alignItems: "baseline",
        marginBottom: 56, maxWidth: 1400, margin: "0 auto 56px",
        flexWrap: "wrap", gap: 12,
      }}>
        <div>
          <div style={{ fontFamily: MONO, fontSize: ".6rem", letterSpacing: ".28em", textTransform: "uppercase", color: "#666", marginBottom: 10, fontWeight: 700 }}>
            Photography
          </div>
          <div style={{ fontFamily: ARRAY, fontSize: "clamp(2.2rem,5vw,4.4rem)", letterSpacing: ".04em", textTransform: "uppercase", color: "#0A0A0B", lineHeight: 1 }}>
            Frames
          </div>
        </div>
        <div style={{ fontFamily: NIPPO, fontWeight: 300, fontSize: ".92rem", color: "#666", maxWidth: 280, textAlign: "right", lineHeight: 1.7 }}>
          Things I saw and thought were worth keeping.
        </div>
      </div>

      <div ref={gridRef} className="frames-grid">
        {PHOTOS.map(p => {
          const count   = likes[p.id] || 0;
          const isLiked = userLiked.has(p.id);
          return (
            <div key={p.id} className="ftile" style={{ position: "relative", aspectRatio: "4/3", overflow: "hidden", background: "#ECEAE4", opacity: 0 }}>
              <img src={p.src} alt="" draggable={false}
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
              {/* Optional: liking never hides or reveals content */}
              <button
                onClick={() => handleLike(p.id)}
                aria-pressed={isLiked}
                aria-label={`Like this photo, ${count} ${count === 1 ? "like" : "likes"}`}
                style={{
                  position: "absolute", bottom: 14, left: 14,
                  display: "inline-flex", alignItems: "center", gap: 8,
                  padding: "8px 14px", borderRadius: 100, border: "none", cursor: "pointer",
                  background: "rgba(0,0,0,0.55)", color: isLiked ? "#ff7fa6" : "#F9F9F7",
                  fontFamily: MONO, fontSize: ".64rem",
                }}
              >
                <Heart filled={isLiked} /> {count}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}