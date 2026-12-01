import mongoose from "mongoose";

// Opens one connection to MongoDB for the whole server. Mongoose reuses it for every query after this.
// The connection string holds a password, so it lives in .env as MONGODB_URI and never in the code.
export async function connectDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set. Add it to resume_parser_server/.env and restart.");
  }
  await mongoose.connect(uri);
  console.log(`Connected to MongoDB (database: ${mongoose.connection.name})`);
}
