const conversations = new Map();

export function getHistory(conversationId) {
  return (conversations.get(conversationId) ?? []).map((message) => ({ ...message }));
}

export function appendTurn(conversationId, prompt, response) {
  const history = conversations.get(conversationId) ?? [];
  history.push({ role: "user", content: prompt }, { role: "assistant", content: response });
  conversations.set(conversationId, history);
}

export function clearConversation(conversationId) {
  conversations.delete(conversationId);
}
