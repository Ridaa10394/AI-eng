import { useEffect, useRef, useState } from "react";
import { sendChatMessage, fetchConversations, fetchMessages } from "./api.js";

const TITLE_LENGTH = 100;

function createChat() {
  return { id: crypto.randomUUID(), title: "New chat", messages: [], loaded: true };
}

function makeTitle(prompt) {
  return prompt.slice(0, TITLE_LENGTH);
}

export default function App() {
  const [state, setState] = useState(() => {
    const chat = createChat();
    return { chats: [chat], activeId: chat.id };
  });
  const [input, setInput] = useState("");
  const [status, setStatus] = useState("");
  const [notice, setNotice] = useState("");
  const bottomRef = useRef(null);

  const { chats, activeId } = state;
  const activeChat = chats.find((chat) => chat.id === activeId);
  const busy = status !== "";

  useEffect(() => {
    let cancelled = false;
    fetchConversations()
      .then((saved) => {
        if (cancelled) return;
        setState((prev) => {
          const known = new Set(prev.chats.map((chat) => chat.id));
          const restored = saved
            .filter((conversation) => !known.has(conversation.id))
            .map((conversation) => ({ id: conversation.id, title: conversation.title, messages: [], loaded: false }));
          return { ...prev, chats: [...prev.chats, ...restored] };
        });
      })
      .catch((err) => {
        if (!cancelled) setNotice(`Could not load saved conversations: ${err.message}`);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages.length, status]);

  function updateChat(id, updater) {
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((chat) => (chat.id === id ? updater(chat) : chat)),
    }));
  }

  function handleNewChat() {
    if (busy) return;
    const chat = createChat();
    setState((prev) => ({ chats: [chat, ...prev.chats], activeId: chat.id }));
    setInput("");
    setNotice("");
  }

  async function handleSelect(id) {
    if (busy || id === activeId) return;
    setState((prev) => ({ ...prev, activeId: id }));
    setInput("");
    setNotice("");

    const chat = chats.find((item) => item.id === id);
    if (chat.loaded) return;

    setStatus("loading");
    try {
      const messages = await fetchMessages(id);
      updateChat(id, (item) => ({ ...item, messages, loaded: true }));
    } catch (err) {
      setNotice(`Could not load this conversation: ${err.message}`);
    } finally {
      setStatus("");
    }
  }

  async function handleSend(event) {
    event.preventDefault();
    if (busy || !activeChat.loaded) return;

    const prompt = input.trim();
    if (!prompt) {
      setNotice("Type a message before sending.");
      return;
    }

    const conversationId = activeId;
    setNotice("");
    setInput("");
    setStatus("sending");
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
      setStatus("");
    }
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <button className="new-chat" onClick={handleNewChat} disabled={busy}>
          + New Chat
        </button>
        <ul className="chat-list">
          {chats.map((chat) => (
            <li key={chat.id}>
              <button
                className={chat.id === activeId ? "chat-item active" : "chat-item"}
                onClick={() => handleSelect(chat.id)}
                disabled={busy}
                title={chat.title}
              >
                {chat.title}
              </button>
            </li>
          ))}
        </ul>
        <p className="hint">Conversations are saved in MongoDB. After a refresh, reopen them from this list.</p>
      </aside>

      <main className="chat">
        <header className="chat-header">
          <h1>{activeChat.title}</h1>
          <span className="chat-id">id: {activeChat.id}</span>
        </header>

        <div className="messages">
          {activeChat.messages.length === 0 && activeChat.loaded && (
            <p className="empty">Start the conversation below.</p>
          )}
          {!activeChat.loaded && status === "" && (
            <p className="empty">This saved conversation is not loaded. Select it again to retry.</p>
          )}
          {activeChat.messages.map((message, index) => (
            <div key={index} className={`message ${message.role}`}>
              <span className="role">
                {message.role === "user" ? "You" : message.role === "assistant" ? "Tutor" : "Error"}
              </span>
              <p>{message.content}</p>
            </div>
          ))}
          {status === "sending" && <p className="loading">Tutor is thinking...</p>}
          {status === "loading" && <p className="loading">Loading conversation...</p>}
          <div ref={bottomRef} />
        </div>

        <form className="composer" onSubmit={handleSend}>
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask your coding question"
            disabled={busy || !activeChat.loaded}
          />
          <button type="submit" disabled={busy || !activeChat.loaded}>
            Send
          </button>
        </form>
        {notice && <p className="notice">{notice}</p>}
      </main>
    </div>
  );
}
