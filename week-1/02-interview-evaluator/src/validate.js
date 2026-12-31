const REQUIRED = ["topic", "difficulty", "question", "candidateAnswer"];
const MAX_LENGTH = 4000;

export function validateEvaluateRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }

  const value = {};
  for (const field of REQUIRED) {
    const raw = body[field];
    if (typeof raw !== "string" || raw.trim() === "") {
      return { ok: false, error: `"${field}" is required and must be a non-empty string.` };
    }
    if (raw.trim().length > MAX_LENGTH) {
      return { ok: false, error: `"${field}" must be at most ${MAX_LENGTH} characters.` };
    }
    value[field] = raw.trim();
  }

  if (body.referenceAnswer !== undefined) {
    if (typeof body.referenceAnswer !== "string" || body.referenceAnswer.trim() === "") {
      return { ok: false, error: `"referenceAnswer" must be a non-empty string when provided.` };
    }
    if (body.referenceAnswer.trim().length > MAX_LENGTH) {
      return { ok: false, error: `"referenceAnswer" must be at most ${MAX_LENGTH} characters.` };
    }
    value.referenceAnswer = body.referenceAnswer.trim();
  }

  return { ok: true, value };
}
