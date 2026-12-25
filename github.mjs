// Refresh on build and serve live via /api/activity. Keep the last verified calendar when offline or rate limited.
import { realpathSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const activityFile = new URL("./activity.json", import.meta.url);

export async function fetchActivity() {
  const res = await fetch("https://github.com/users/DeV-433/contributions", {
    signal: AbortSignal.timeout(6500),
    headers: { "User-Agent": "portfolio-activity-fetch" },
  });
  if (!res.ok) throw new Error(`GitHub returned ${res.status}`);
  const html = await res.text();
  const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in the last year/);
  const total = totalMatch ? Number(totalMatch[1].replaceAll(",", "")) : NaN;
  const tips = new Map(
    [
      ...html.matchAll(
        /for="(contribution-day-component-[^"]+)"[^>]*>(No|\d+) contributions? on/g,
      ),
    ].map(([, id, n]) => [id, n === "No" ? 0 : Number(n)]),
  );
  const days = [
    ...html.matchAll(
      /data-date="(\d{4}-\d{2}-\d{2})" id="([^"]+)" data-level="([0-4])"/g,
    ),
  ]
    .map(([, date, id, level]) => [date, tips.get(id), Number(level)])
    .filter(
      ([date, count, level]) =>
        datePattern.test(date) &&
        Number.isFinite(count) &&
        count >= 0 &&
        Number.isInteger(level) &&
        level >= 0 &&
        level <= 4,
    )
    .sort(([a], [b]) => a.localeCompare(b));
  if (
    !Number.isFinite(total) ||
    days.length < 365 ||
    days.reduce((sum, [, count]) => sum + count, 0) !== total
  )
    throw new Error("Incomplete calendar");
  return { total, days };
}

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return (
      realpathSync(fileURLToPath(import.meta.url)) ===
      realpathSync(resolve(process.argv[1]))
    );
  } catch {
    return false;
  }
}

if (isMainModule()) {
  try {
    const data = await fetchActivity();
    await writeFile(activityFile, JSON.stringify(data));
    console.log(data.days.at(-1)[0], data.total);
  } catch (err) {
    console.warn("Using stored GitHub activity.", err.message);
  }
}
