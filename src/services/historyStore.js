import mongoose from "mongoose";
import { ResumeReport } from "../models/ResumeReport.js";

// The list view only needs the headline numbers, so the long skill and advice lists are not read.
const SUMMARY_FIELDS = "overall scores words createdAt";

// A MongoDB ObjectId is 24 hexadecimal characters. Checking this first means a bad id gets a 404,
// instead of Mongoose throwing a cast error.
const OBJECT_ID = /^[a-f\d]{24}$/i;

// MongoDB names the id field _id and adds __v. The frontend expects a plain id instead.
function withId(doc) {
  const { _id, __v, ...rest } = doc;
  return { id: _id.toString(), ...rest };
}

// Newest first, capped so the page stays fast as the history grows.
export async function listReports(limit = 50) {
  const docs = await ResumeReport.find({}, SUMMARY_FIELDS)
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
  return docs.map(withId);
}

// Returns the full report, or null if the id is not a valid ObjectId or no report has it.
export async function getReport(id) {
  if (!OBJECT_ID.test(id)) return null;
  const doc = await ResumeReport.findById(id).lean();
  return doc ? withId(doc) : null;
}
