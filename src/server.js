import express from "express";
import { analyzeRouter } from "./routes/analyze.js";
import { connectDb } from "./db/connect.js";
import { reportsRouter } from "./routes/reports.js";

const PORT = Number(process.env.PORT) || 3001;

// Refuse to start without the key, so the failure shows up here rather than on the first request.
if (!process.env.LABD_API_KEY) {
  console.error("LABD_API_KEY is not set. Add it to resume_parser_server/.env and restart.");
  process.exit(1);
}

const app = express();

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

// Connect to MongoDB before taking requests, so a save never runs without a connection.
try {
  await connectDb();
} catch (err) {
  console.error("Could not connect to MongoDB:", err.message);
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`Resume parser server listening on http://localhost:${PORT}`);
});
