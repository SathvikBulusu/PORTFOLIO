/* How often the site has been seen: every time a page opens counts as one view, as in Vercel Analytics (api/visitors.js).
   If the counter does not answer, nothing is shown: never a made-up number. */
fetch("/api/visitors", { method: "POST" })
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(({ views: n }) => { if (n > 0) document.documentElement.classList.add("counted"), document.querySelectorAll(".views").forEach(e => { e.textContent = `${n.toLocaleString("en")} ${n === 1 ? "view" : "views"}`; }); })
  .catch(() => { /* no number */ });
