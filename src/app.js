import express from "express";
import { analyzeRouter } from "./routes/analyze.js";
import { reportsRouter } from "./routes/reports.js";

// Builds the Express app without starting it. server.js listens on your machine;
// api/index.js hands this same app to Vercel. Neither one needs a second copy of the routes.
export const app = express();

// Some hosts load this file directly and look for a default export.
// The named export is still what server.js and api/index.js import.
export default app;

// Accept JSON bodies. The limit is generous enough for a long resume and job description.
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/api", analyzeRouter);
app.use("/api", reportsRouter);

// Express 4 does not catch errors from async handlers, so anything that reaches here is a bug or a bad body.
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "The request body is not valid JSON." });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "The request is too large." });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server." });
});
