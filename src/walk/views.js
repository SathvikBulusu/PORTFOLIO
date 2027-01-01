/* How often the site has been seen: the page views in Vercel Analytics (api/visitors.js), asked when the page
   opens and again each time the pointer reaches the name, so the number is fresh.
   If the counter does not answer, nothing is shown: never a made-up number. */
const ask = () => fetch("/api/visitors")
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(({ views: n }) => { if (n > 0) document.documentElement.classList.add("counted"), document.querySelectorAll(".views").forEach(e => { e.textContent = `${n.toLocaleString("en")} ${n === 1 ? "view" : "views"}`; }); })
  .catch(() => { /* no number, or the last one stays */ });
ask();
document.querySelectorAll(".views").forEach(e => e.parentElement.addEventListener("pointerenter", ask));
