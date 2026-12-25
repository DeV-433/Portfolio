// Refresh on build and serve live via /api/activity. Keep the last verified calendar when offline or rate limited.
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export async function fetchActivity() {
  const res = await fetch("https://github.com/users/DeV-433/contributions", {
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw Error(res.status);
  const html = await res.text();
  const total = Number(
    html
      .match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1]
      .replaceAll(",", ""),
  );
  const tips = new Map(
    [
      ...html.matchAll(
        /for="(contribution-day-component-[^"]+)"[^>]*>(No|\d+) contributions? on/g,
      ),
    ].map(([, id, n]) => [id, n === "No" ? 0 : Number(n)]),
  );
  const days = [
    ...html.matchAll(/data-date="([\d-]+)" id="([^"]+)" data-level="(\d)"/g),
  ]
    .map(([, date, id, level]) => [date, tips.get(id), +level])
    .sort(([a], [b]) => a.localeCompare(b));
  if (days.length < 365 || days.reduce((a, d) => a + d[1], 0) !== total)
    throw Error("Incomplete calendar");
  return { total, days };
}

if (
  process.argv[1] &&
  fileURLToPath(import.meta.url) === resolve(process.argv[1])
) {
  try {
    const data = await fetchActivity();
    await writeFile("activity.json", JSON.stringify(data));
    console.log(data.days.at(-1)[0], data.total);
  } catch (err) {
    console.warn("Using stored GitHub activity.", err.message);
  }
}
