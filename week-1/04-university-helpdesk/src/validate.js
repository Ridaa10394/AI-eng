const MAX_PROMPT = 2000;

export function validatePrompt(body) {
  const prompt = body?.prompt;
  if (typeof prompt !== "string" || prompt.trim() === "") {
    return { ok: false, error: `"prompt" is required and must be a non-empty string.` };
  }
  if (prompt.trim().length > MAX_PROMPT) {
    return { ok: false, error: `"prompt" must be at most ${MAX_PROMPT} characters.` };
  }
  return { ok: true, value: prompt.trim() };
}
