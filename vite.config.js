import { fetchActivity } from "./github.mjs";

function utcBucketKey() {
  const now = new Date();
  const cutoff = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
    0,
    5,
  );
  const effective =
    now.getTime() >= cutoff ? now : new Date(now.getTime() - 86400000);
  return effective.toISOString().slice(0, 10);
}

function activityApiDev() {
  let cached;
  let dayKey;
  let inflight;
  return {
    name: "activity-api-dev",
    configureServer(server) {
      server.middlewares.use("/api/activity", async (req, res, next) => {
        const path = (req.url || "").split("?")[0];
        if (path !== "" && path !== "/") return next();
        if (req.method !== "GET" && req.method !== "HEAD") {
          res.statusCode = 405;
          res.setHeader("Allow", "GET, HEAD");
          res.end();
          return;
        }
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        try {
          const today = utcBucketKey();
          if (!cached || dayKey !== today) {
            if (!inflight) {
              inflight = fetchActivity()
                .then((data) => {
                  cached = data;
                  dayKey = today;
                  return data;
                })
                .finally(() => {
                  inflight = null;
                });
            }
            await inflight;
          }
          res.statusCode = 200;
          res.end(req.method === "HEAD" ? undefined : JSON.stringify(cached));
        } catch (err) {
          console.error(
            "Dev /api/activity failed:",
            err?.message || err,
          );
          res.statusCode = 502;
          res.end(
            req.method === "HEAD"
              ? undefined
              : JSON.stringify({ error: "Unable to fetch GitHub activity" }),
          );
        }
      });
    },
  };
}

export default {
  base: "./",
  plugins: [activityApiDev()],
  build: {
    cssTarget: ["chrome100", "safari15", "firefox100"],
    rolldownOptions: {
      onwarn(warning, warn) {
        if (warning.code !== "MODULE_LEVEL_DIRECTIVE") warn(warning);
      },
    },
  },
};
