import mongoose from "mongoose";
import { app } from "../src/app.js";
import { connectDb } from "../src/db/connect.js";

// Vercel runs this file as a serverless function: it is called once per request, not started once.
// So the MongoDB connection is opened on the first request and reused by later ones while the function stays warm.
let connecting = null;

export default async function handler(req, res) {
  try {
    if (mongoose.connection.readyState !== 1) {
      connecting ??= connectDb().catch((err) => {
        connecting = null; // Let the next request try again instead of reusing the failure.
        throw err;
      });
      await connecting;
    }
  } catch (err) {
    console.error("Could not connect to MongoDB:", err.message);
    return res.status(500).json({ error: "The server could not reach its database." });
  }
  return app(req, res);
}
