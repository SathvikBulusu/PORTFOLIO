/* api/visitors.js
   GET  → { views }
   POST → counts one page view, then { views } */
import { redis, key } from "./_redis.js";

/* Page views Vercel Analytics had counted on the live site (2027-01-02) before this
   database existed. A real number: never raise it by hand. */
const EARLIER = process.env.VERCEL_ENV === "production" ? 18 : 0;

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET" && req.method !== "POST") return res.status(405).end();
  try {
    const n = req.method === "POST" ? await redis.incr(key("views")) : await redis.get(key("views"));
    return res.json({ views: EARLIER + Number(n || 0) });
  } catch (e) {
    console.error("views:", e);
    return res.status(503).json({ error: "Counter unavailable" });
  }
}
