/* api/likes.js — like counts for the photos in Frames */
import { redis, key as redisKey } from "./_redis.js";

export default async function handler(req, res) {
  try {
    /* GET ?ids=p0,p1,p2  — bulk fetch like counts */
    if (req.method === "GET") {
      const ids = (req.query.ids || "").split(",").filter(Boolean);
      if (!ids.length) return res.json({});

      const keys = ids.map(id => redisKey(`likes:${id}`));
      const vals  = await redis.mget(...keys);

      const result = {};
      ids.forEach((id, i) => { result[id] = Number(vals[i] || 0); });
      return res.json(result);
    }

    /* POST { photoId, action: "like"|"unlike" } */
    if (req.method === "POST") {
      const { photoId, action } = req.body || {};
      if (!/^p\d{1,3}$/.test(photoId) || !["like", "unlike"].includes(action)) return res.status(400).json({ error: "Invalid like" });

      const key = redisKey(`likes:${photoId}`);
      let count;
      if (action === "like") {
        count = await redis.incr(key);
      } else {
        count = await redis.decr(key);
        if (count < 0) { await redis.set(key, 0); count = 0; }
      }
      return res.json({ count });
    }

    return res.status(405).end();
  } catch (e) {
    console.error("likes:", e);
    return res.status(503).json({ error: "Likes unavailable" });
  }
}
