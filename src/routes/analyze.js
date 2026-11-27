import { Router } from "express";
import { askLabd, LabdError } from "../services/labdClient.js";
import { buildPrompt } from "../services/prompt.js";
import { parseReport, ReportFormatError } from "../services/parseReport.js";
import { saveReport } from "../services/reportStore.js";

export const analyzeRouter = Router();

// Each call spends allowance, and labd bills by size, so cap the input length.
const MAX_CHARS = 40000;

function checkText(value, name) {
  if (typeof value !== "string" || !value.trim()) {
    return `${name} is required.`;
  }
  if (value.length > MAX_CHARS) {
    return `${name} is too long. The limit is ${MAX_CHARS} characters.`;
  }
  return null;
}

// POST /api/analyze  { resumeText, jobDescription } -> { id, report, credits }
analyzeRouter.post("/analyze", async (req, res) => {
  const { resumeText, jobDescription } = req.body ?? {};

  const problem = checkText(resumeText, "resumeText") || checkText(jobDescription, "jobDescription");
  if (problem) {
    return res.status(400).json({ error: problem });
  }

  try {
    const { text, percentLeft } = await askLabd([
      { role: "user", content: buildPrompt(resumeText, jobDescription) },
    ]);

    const analysis = parseReport(text);
    const words = resumeText.replace(/\s+/g, " ").trim().split(" ").filter(Boolean).length;

    const report = {
      ...analysis,
      words,
      createdAt: new Date().toISOString(),
    };

    const id = await saveReport(report);
    res.json({ id, report, credits: { percentLeft } });
  } catch (err) {
    if (err instanceof LabdError || err instanceof ReportFormatError) {
      return res.status(err.status ?? 502).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({ error: "Something went wrong while analysing the resume." });
  }
});
