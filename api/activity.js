import { fetchActivity } from "../github.mjs";

function secondsUntilNextUtcUpdate() {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth();
  const d = now.getUTCDate();
  let next = Date.UTC(y, m, d, 0, 5);
  if (now.getTime() >= next) next = Date.UTC(y, m, d + 1, 0, 5);
  return Math.max(60, Math.floor((next - now.getTime()) / 1000));
}

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).end();
  }
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  try {
    const data = await fetchActivity();
    res.setHeader(
      "Cache-Control",
      `public, max-age=0, must-revalidate, s-maxage=${secondsUntilNextUtcUpdate()}, stale-while-revalidate=3600`,
    );
    if (req.method === "HEAD") return res.status(200).end();
    return res.status(200).json(data);
  } catch (err) {
    console.error("Failed to fetch GitHub activity:", err?.message || err);
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=300");
    if (req.method === "HEAD") return res.status(502).end();
    return res.status(502).json({ error: "Unable to fetch GitHub activity" });
  }
}
