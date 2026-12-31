const MAX_TEXT = 100;
const MAX_SKILLS = 50;

function cleanString(value, field, errors) {
  if (typeof value !== "string" || value.trim() === "") {
    errors.push(`"${field}" is required and must be a non-empty string.`);
    return null;
  }
  if (value.trim().length > MAX_TEXT) {
    errors.push(`"${field}" must be at most ${MAX_TEXT} characters.`);
    return null;
  }
  return value.trim();
}

export function validateAnalyzeRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }

  const errors = [];
  const targetRole = cleanString(body.targetRole, "targetRole", errors);
  const experienceLevel = cleanString(body.experienceLevel, "experienceLevel", errors);
  const location = cleanString(body.location, "location", errors);

  let currentSkills = null;
  if (
    !Array.isArray(body.currentSkills) ||
    body.currentSkills.length > MAX_SKILLS ||
    body.currentSkills.some((s) => typeof s !== "string" || s.trim() === "" || s.trim().length > MAX_TEXT)
  ) {
    errors.push(`"currentSkills" must be an array (up to ${MAX_SKILLS}) of non-empty strings. An empty array is allowed.`);
  } else {
    currentSkills = body.currentSkills.map((s) => s.trim());
  }

  let weeksAvailable;
  if (body.weeksAvailable !== undefined) {
    if (!Number.isInteger(body.weeksAvailable) || body.weeksAvailable < 1 || body.weeksAvailable > 52) {
      errors.push(`"weeksAvailable" must be an integer between 1 and 52 when provided.`);
    } else {
      weeksAvailable = body.weeksAvailable;
    }
  }

  if (errors.length) return { ok: false, error: errors.join(" ") };

  return { ok: true, value: { targetRole, currentSkills, experienceLevel, location, weeksAvailable } };
}
