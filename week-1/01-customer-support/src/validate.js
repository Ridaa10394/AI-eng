import { ALLOWED_TONES } from "./policies.js";

const MAX_NAME = 100;
const MAX_COMPLAINT = 2000;

export function validateSupportRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }

  const { customerName, complaint, tone } = body;

  for (const [field, value] of [
    ["customerName", customerName],
    ["complaint", complaint],
    ["tone", tone],
  ]) {
    if (typeof value !== "string" || value.trim() === "") {
      return { ok: false, error: `"${field}" is required and must be a non-empty string.` };
    }
  }

  if (customerName.trim().length > MAX_NAME) {
    return { ok: false, error: `"customerName" must be at most ${MAX_NAME} characters.` };
  }
  if (complaint.trim().length > MAX_COMPLAINT) {
    return { ok: false, error: `"complaint" must be at most ${MAX_COMPLAINT} characters.` };
  }

  const normalizedTone = tone.trim().toLowerCase();
  if (!ALLOWED_TONES.includes(normalizedTone)) {
    return { ok: false, error: `"tone" must be one of: ${ALLOWED_TONES.join(", ")}.` };
  }

  return {
    ok: true,
    value: {
      customerName: customerName.trim(),
      complaint: complaint.trim(),
      tone: normalizedTone,
    },
  };
}
