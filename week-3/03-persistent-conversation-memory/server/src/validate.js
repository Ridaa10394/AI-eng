const ID_PATTERN = /^[A-Za-z0-9_-]{1,100}$/;
const MAX_PROMPT = 4000;

export function isValidConversationId(id) {
  return typeof id === "string" && ID_PATTERN.test(id);
}

export function validateChatRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }

  const { conversationId, prompt } = body;

  if (!isValidConversationId(conversationId)) {
    return { ok: false, error: `"conversationId" must be 1-100 letters, digits, hyphens or underscores.` };
  }
  if (typeof prompt !== "string" || prompt.trim() === "") {
    return { ok: false, error: `"prompt" is required and must be a non-empty string.` };
  }
  if (prompt.trim().length > MAX_PROMPT) {
    return { ok: false, error: `"prompt" must be at most ${MAX_PROMPT} characters.` };
  }

  return { ok: true, value: { conversationId, prompt: prompt.trim() } };
}
