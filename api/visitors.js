/* api/visitors.js
   GET → { views }: the page views Vercel Analytics shows for the live site, so both numbers are the same.
   ANALYTICS_TOKEN is a Vercel access token, set in the project's environment variables. It stays on the
   server: never send it to the page, log it or put it in the code. */
const COUNT = "https://api.vercel.com/v1/query/web-analytics/visits/count?projectId=at23&slug=sathvikbulusus-projects";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).end();
  try {
    if (!process.env.ANALYTICS_TOKEN) throw new Error("ANALYTICS_TOKEN is not set");
    const r = await fetch(COUNT, { headers: { Authorization: `Bearer ${process.env.ANALYTICS_TOKEN}` }, signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error(`Vercel answered ${r.status}`);
    const views = (await r.json()).data?.pageviews;
    if (!Number.isFinite(views)) throw new Error("No page views in the answer");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=5"); // one question to Vercel every 5 seconds at most
    return res.json({ views });
  } catch (e) {
    console.error("views:", e.message);
    return res.status(503).json({ error: "Counter unavailable" });
  }
}
