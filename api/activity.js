import { fetchActivity } from "../github.mjs";

function secondsUntilNextUtcUpdate() {
  const now = new Date();
  const next = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0,
    5,
  );
  return Math.max(60, Math.floor((next - now.getTime()) / 1000));
}

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).end();
  }
  try {
    const data = await fetchActivity();
    res.setHeader(
      "Cache-Control",
      `public, s-maxage=${secondsUntilNextUtcUpdate()}, stale-while-revalidate=3600`,
    );
    if (req.method === "HEAD") return res.status(200).end();
    return res.status(200).json(data);
  } catch {
    res.setHeader("Cache-Control", "public, s-maxage=300");
    return res.status(502).json({ error: "Unable to fetch GitHub activity" });
  }
}
