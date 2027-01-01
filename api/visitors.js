/* api/visitors.js
   GET                 → { visitors, visits }
   POST { isNew }      → counts one visit, plus one visitor when isNew is true */
import { redis, key } from "./_redis.js";

/* Visitors Vercel Analytics had counted on the live site (2027-01-02) before this
   database existed. A real number: never raise it by hand. */
const EARLIER = process.env.VERCEL_ENV === "production" ? 8 : 0;

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "POST") {
      const isNew = req.body?.isNew === true;
      const [visits, visitors] = await Promise.all([
        redis.incr(key("visits")),
        isNew ? redis.incr(key("visitors")) : redis.get(key("visitors")),
      ]);
      return res.json({ visitors: EARLIER + Number(visitors || 0), visits });
    }
    if (req.method === "GET") {
      const [visitors, visits] = await redis.mget(key("visitors"), key("visits"));
      return res.json({ visitors: EARLIER + Number(visitors || 0), visits: Number(visits || 0) });
    }
    return res.status(405).end();
  } catch (e) {
    console.error("visitors:", e);
    return res.status(503).json({ error: "Counter unavailable" });
  }
}
