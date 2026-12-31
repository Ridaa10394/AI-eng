export async function sendChatMessage(conversationId, prompt) {
  let res;
  try {
    res = await fetch("/api/tutor/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId, prompt }),
    });
  } catch {
    throw new Error("Could not reach the server.");
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status}).`);
  if (typeof data?.response !== "string" || data.response.trim() === "") {
    throw new Error("The server returned an empty reply.");
  }
  return data;
}
