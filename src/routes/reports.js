import { Router } from "express";
import { listReports, getReport } from "../services/historyStore.js";

export const reportsRouter = Router();

// GET /api/reports -> { reports: [summary, ...] }, newest first
reportsRouter.get("/reports", async (req, res, next) => {
  try {
    res.json({ reports: await listReports() });
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/:id -> { report }
reportsRouter.get("/reports/:id", async (req, res, next) => {
  try {
    const report = await getReport(req.params.id);
    if (!report) {
      return res.status(404).json({ error: "No report with that id." });
    }
    res.json({ report });
  } catch (err) {
    next(err);
  }
});
