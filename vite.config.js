import { fetchActivity } from "./github.mjs";

function activityApiDev() {
  let cached;
  let dayKey;
  return {
    name: "activity-api-dev",
    configureServer(server) {
      server.middlewares.use("/api/activity", async (req, res) => {
        if (req.method !== "GET" && req.method !== "HEAD") {
          res.statusCode = 405;
          res.setHeader("Allow", "GET, HEAD");
          res.end();
          return;
        }
        try {
          const today = new Date().toISOString().slice(0, 10);
          if (!cached || dayKey !== today) {
            cached = await fetchActivity();
            dayKey = today;
          }
          res.statusCode = 200;
          res.setHeader("Content-Type", "application/json");
          res.end(req.method === "HEAD" ? undefined : JSON.stringify(cached));
        } catch {
          res.statusCode = 502;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "Unable to fetch GitHub activity" }));
        }
      });
    },
  };
}

export default {
  base: "./",
  plugins: [activityApiDev()],
  build: {
    rolldownOptions: {
      onwarn(warning, warn) {
        if (warning.code !== "MODULE_LEVEL_DIRECTIVE") warn(warning);
      },
    },
  },
};
