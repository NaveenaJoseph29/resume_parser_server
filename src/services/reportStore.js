import { ResumeReport } from "../models/ResumeReport.js";

// Saves one analysis to MongoDB and returns its id as a string.
// Only the fields listed here are written, so anything else on the object is left out on purpose.
export async function saveReport(report) {
  const doc = await ResumeReport.create({
    overall: report.overall,
    scores: report.scores,
    matched: report.matched,
    missing: report.missing,
    extraSkills: report.extraSkills,
    strengths: report.strengths,
    weaknesses: report.weaknesses,
    words: report.words,
  });
  return doc.id;
}
