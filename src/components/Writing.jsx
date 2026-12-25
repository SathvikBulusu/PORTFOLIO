/* Every post is listed. A post becomes a link once it has a real href. */
const WRITES = {
  "May '26": [
    { title:"The AI Speed Run, why I'm doing this",            href:"#" },
    { title:"NumPy: C under the hood, arrays all the way down", href:"#" },
    { title:"Pandas: humbled by syntax, schooled by datetime",  href:"#" },
  ],
  "Jun '26": [
    { title:"EDA complete: a decade of Python in under 10 hours", href:"#" },
    { title:"ML kickoff: problem selection & the parameter split", href:"#" },
  ],
};

const row = { display:"block", fontFamily:"'Nippo',sans-serif", fontWeight:300, fontSize:"1.12rem", color:"#0A0A0B", textDecoration:"none", padding:"13px 0", lineHeight:1.4 };

export default function Writing() {
  return (
    <section id="writing" style={{ background:"#F9F9F7", padding:"96px 48px", borderTop:"1px solid #ECEAE4" }}>
      <h2 className="rv" style={{ fontFamily:"'Array',monospace", fontWeight:600, fontSize:"clamp(2rem,5vw,4rem)", letterSpacing:".04em", textTransform:"uppercase", color:"#0A0A0B", lineHeight:1.05, marginBottom:52 }}>
        Writing.
      </h2>
      {Object.entries(WRITES).map(([month, posts]) => (
        <div key={month} className="rv" style={{ display:"flex", flexWrap:"wrap", gap:"8px 48px", padding:"24px 0", borderTop:"1px solid #DDD9CF" }}>
          <h3 style={{ width:120, paddingTop:18, fontFamily:"'Space Mono',monospace", fontWeight:700, fontSize:".66rem", letterSpacing:".14em", textTransform:"uppercase", color:"#555" }}>{month}</h3>
          <div style={{ flex:"1 1 280px" }}>
            {posts.map(p => p.href && p.href !== "#"
              ? <a key={p.title} href={p.href} target="_blank" rel="noopener noreferrer" data-cursor="Read" style={row}>{p.title}</a>
              : <div key={p.title} style={row}>{p.title}</div>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}
