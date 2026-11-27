// Turns labd's reply into a report with a known shape. The model's text is not trusted:
// we pull out the JSON, check every field and clamp the numbers before anything is saved or shown.
export class ReportFormatError extends Error {
  constructor(message) {
    super(message);
    this.name = "ReportFormatError";
    this.status = 502;
  }
}

const CATEGORIES = ["Keywords", "Skills", "Experience", "Sections", "Format"];
const MAX_LIST_ITEMS = 50;

// The reply may wrap the JSON in code fences or add words around it, so take the outermost braces.
function extractJson(raw) {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end <= start) {
    throw new ReportFormatError("The AI reply did not contain a report.");
  }
  return raw.slice(start, end + 1);
}

function toScore(value, name) {
  const n = Number(value);
  if (!Number.isFinite(n)) {
    throw new ReportFormatError(`The AI reply had no valid score for ${name}.`);
  }
  return Math.max(0, Math.min(100, Math.round(n)));
}

function toStrings(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => typeof item === "string" && item.trim())
    .map((item) => item.trim())
    .slice(0, MAX_LIST_ITEMS);
}

export function parseReport(raw) {
  let data;
  try {
    data = JSON.parse(extractJson(raw));
  } catch (err) {
    if (err instanceof ReportFormatError) throw err;
    throw new ReportFormatError("The AI reply was not valid JSON.");
  }

  const scores = {};
  for (const name of CATEGORIES) {
    scores[name] = toScore(data.scores?.[name], name);
  }

  return {
    overall: toScore(data.overall, "overall"),
    scores,
    matched: toStrings(data.matched),
    missing: toStrings(data.missing),
    extraSkills: toStrings(data.extraSkills),
    strengths: toStrings(data.strengths),
    weaknesses: toStrings(data.weaknesses),
  };
}
