async function readJson(res) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

async function request(path, options) {
  let res;
  try {
    res = await fetch(path, options);
  } catch {
    throw new Error("Could not reach the server.");
  }
  const data = await readJson(res);
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status}).`);
  return data;
}

export async function sendChatMessage(conversationId, prompt) {
  const data = await request("/api/tutor/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ conversationId, prompt }),
  });
  if (typeof data?.response !== "string" || data.response.trim() === "") {
    throw new Error("The server returned an empty reply.");
  }
  return data;
}

export async function fetchConversations() {
  const data = await request("/api/conversations");
  if (!Array.isArray(data)) throw new Error("Unexpected response from the server.");
  return data;
}

export async function fetchMessages(conversationId) {
  const data = await request(`/api/conversations/${encodeURIComponent(conversationId)}/messages`);
  if (!Array.isArray(data?.messages)) throw new Error("Unexpected response from the server.");
  return data.messages;
}
