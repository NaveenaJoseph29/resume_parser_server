import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";

// Every report is written as a JSON file in reports/ inside this server folder.
const REPORTS_DIR = path.resolve(import.meta.dirname, "..", "..", "reports");

// Returns the id of the saved report, which is also its file name without .json.
export async function saveReport(report) {
  await mkdir(REPORTS_DIR, { recursive: true });
  const id = `${Date.now()}-${randomUUID().slice(0, 8)}`;
  await writeFile(path.join(REPORTS_DIR, `${id}.json`), JSON.stringify(report, null, 2));
  return id;
}
