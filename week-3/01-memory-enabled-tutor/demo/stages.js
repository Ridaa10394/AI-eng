import { askTutor } from "../src/tutorService.js";
import { buildMessages } from "../src/prompt.js";
import { getHistory, appendTurn, clearConversation } from "../src/historyService.js";

const short = (text, max = 90) => {
  const flat = text.replace(/\s+/g, " ");
  return flat.length > max ? `${flat.slice(0, max)}...` : flat;
};

function printInput(history, prompt) {
  const messages = buildMessages(history, prompt);
  console.log(`  model input (${messages.length} messages):`);
  messages.forEach((m, i) => {
    const text = m.role === "system" ? "<system prompt>" : short(m.content);
    console.log(`    ${i + 1}. ${m.role.padEnd(9)} ${text}`);
  });
}

async function turn(label, history, prompt) {
  console.log(`\n[${label}] user: ${prompt}`);
  printInput(history, prompt);
  const response = await askTutor(history, prompt);
  console.log(`  model reply: ${short(response, 140)}`);
  return response;
}

const NOTE = "Reply in one short sentence.";

console.log("=== STAGE 1: stateless (system + current user message only) ===");
await turn("stateless", [], `My preferred language is JavaScript. ${NOTE}`);
await turn("stateless", [], `Which language do I prefer? ${NOTE}`);

console.log("\n=== STAGE 2: ONE shared array (history leaks between conversations) ===");
const sharedHistory = [];
for (const [label, prompt] of [
  ["student-A", `My preferred language is JavaScript. ${NOTE}`],
  ["student-B", `My preferred language is Python. ${NOTE}`],
  ["student-A", `Which language do I prefer? ${NOTE}`],
]) {
  const response = await turn(label, sharedHistory, prompt);
  sharedHistory.push({ role: "user", content: prompt }, { role: "assistant", content: response });
}
console.log("  -> student-A's last request contained student-B's messages: that is the shared-history risk.");

console.log("\n=== STAGE 3: Map keyed by conversation id (isolated histories) ===");
for (const [id, prompt] of [
  ["chat-A", `My preferred language is JavaScript. ${NOTE}`],
  ["chat-B", `My preferred language is Python. ${NOTE}`],
  ["chat-A", `Which language do I prefer? ${NOTE}`],
]) {
  const response = await turn(id, getHistory(id), prompt);
  appendTurn(id, prompt, response);
}
console.log("  -> chat-A's last request contained only chat-A's messages.");
clearConversation("chat-A");
clearConversation("chat-B");
