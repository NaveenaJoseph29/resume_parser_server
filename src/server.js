import { app } from "./app.js";
import { connectDb } from "./db/connect.js";

const PORT = Number(process.env.PORT) || 3001;

// Refuse to start without the key, so the failure shows up here rather than on the first request.
if (!process.env.LABD_API_KEY) {
  console.error("LABD_API_KEY is not set. Add it to resume_parser_server/.env and restart.");
  process.exit(1);
}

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
