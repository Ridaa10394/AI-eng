import { useEffect, useRef, useState } from "react";
import { sendChatMessage } from "./api.js";

const TITLE_LENGTH = 30;

function createChat() {
  return { id: crypto.randomUUID(), title: "New chat", messages: [] };
}

function makeTitle(prompt) {
  return prompt.length > TITLE_LENGTH ? `${prompt.slice(0, TITLE_LENGTH)}...` : prompt;
}

export default function App() {
  const [state, setState] = useState(() => {
    const chat = createChat();
    return { chats: [chat], activeId: chat.id };
  });
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const bottomRef = useRef(null);

  const { chats, activeId } = state;
  const activeChat = chats.find((chat) => chat.id === activeId);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages.length, pending]);

  function updateChat(id, updater) {
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((chat) => (chat.id === id ? updater(chat) : chat)),
    }));
  }

  function handleNewChat() {
    if (pending) return;
    const chat = createChat();
    setState((prev) => ({ chats: [chat, ...prev.chats], activeId: chat.id }));
    setInput("");
    setNotice("");
  }

  function handleSelect(id) {
    if (pending || id === activeId) return;
    setState((prev) => ({ ...prev, activeId: id }));
    setInput("");
    setNotice("");
  }

  async function handleSend(event) {
    event.preventDefault();
    if (pending) return;

    const prompt = input.trim();
    if (!prompt) {
      setNotice("Type a message before sending.");
      return;
    }

    const conversationId = activeId;
    setNotice("");
    setInput("");
    setPending(true);
    updateChat(conversationId, (chat) => ({
      ...chat,
      title: chat.messages.length === 0 ? makeTitle(prompt) : chat.title,
      messages: [...chat.messages, { role: "user", content: prompt }],
    }));

    try {
      const data = await sendChatMessage(conversationId, prompt);
      updateChat(conversationId, (chat) => ({
        ...chat,
        messages: [...chat.messages, { role: "assistant", content: data.response }],
      }));
    } catch (err) {
      updateChat(conversationId, (chat) => ({
        ...chat,
        messages: [...chat.messages, { role: "error", content: err.message }],
      }));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <button className="new-chat" onClick={handleNewChat} disabled={pending}>
          + New Chat
        </button>
        <ul className="chat-list">
          {chats.map((chat) => (
            <li key={chat.id}>
              <button
                className={chat.id === activeId ? "chat-item active" : "chat-item"}
                onClick={() => handleSelect(chat.id)}
                disabled={pending}
                title={chat.title}
              >
                {chat.title}
              </button>
            </li>
          ))}
        </ul>
        <p className="hint">Chats live only in this page. Refreshing clears the list.</p>
      </aside>

      <main className="chat">
        <header className="chat-header">
          <h1>{activeChat.title}</h1>
          <span className="chat-id">id: {activeChat.id}</span>
        </header>

        <div className="messages">
          {activeChat.messages.length === 0 && <p className="empty">Start the conversation below.</p>}
          {activeChat.messages.map((message, index) => (
            <div key={index} className={`message ${message.role}`}>
              <span className="role">{message.role === "user" ? "You" : message.role === "assistant" ? "Tutor" : "Error"}</span>
              <p>{message.content}</p>
            </div>
          ))}
          {pending && <p className="loading">Tutor is thinking...</p>}
          <div ref={bottomRef} />
        </div>

        <form className="composer" onSubmit={handleSend}>
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask your coding question"
            disabled={pending}
          />
          <button type="submit" disabled={pending}>
            Send
          </button>
        </form>
        {notice && <p className="notice">{notice}</p>}
      </main>
    </div>
  );
}
