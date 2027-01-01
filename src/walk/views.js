/* How many people have seen the site. A browser counts once as a visitor and once per tab as a visit (api/visitors.js).
   If the counter does not answer, nothing is shown: never a made-up number. */
const read = (store, k) => { try { return window[store].getItem(k); } catch { return null; } }, save = (store, k) => { try { window[store].setItem(k, "1"); } catch { /* private window */ } };
const isNew = !read("localStorage", "at23_seen"), counted = !isNew && read("sessionStorage", "at23_visit");
fetch("/api/visitors", counted ? {} : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isNew }) })
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(d => { if (!Number.isFinite(d.visitors)) throw new Error("no number"); save("localStorage", "at23_seen"); save("sessionStorage", "at23_visit"); return d.visitors; })
  .catch(() => 0)
  .then(n => { if (n > 0) document.documentElement.classList.add("counted"), document.querySelectorAll(".views").forEach(e => { e.textContent = `${n.toLocaleString("en")} ${n === 1 ? "view" : "views"}`; }); });
