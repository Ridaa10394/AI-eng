import { useState } from "react";
import { api } from "../api.js";

const LEVELS = ["Beginner", "Intermediate", "Advanced"];

export default function Profiles({ profiles, selectedId, onSelect, onCreated }) {
  const [role, setRole] = useState("");
  const [level, setLevel] = useState("Beginner");
  const [topics, setTopics] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const profile = await api.createProfile({
        role,
        experienceLevel: level,
        topics: topics.split(",").map((t) => t.trim()).filter(Boolean),
      });
      onCreated(profile);
      setRole("");
      setTopics("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid">
      <section className="card">
        <h2>Create profile</h2>
        <form onSubmit={submit}>
          <label>
            Role
            <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Frontend Developer" />
          </label>
          <label>
            Experience level
            <select value={level} onChange={(e) => setLevel(e.target.value)}>
              {LEVELS.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
          <label>
            Topics (comma separated)
            <input value={topics} onChange={(e) => setTopics(e.target.value)} placeholder="JavaScript, React, browser APIs" />
          </label>
          <button disabled={busy}>{busy ? "Saving..." : "Create profile"}</button>
          {error && <p className="error">{error}</p>}
        </form>
      </section>

      <section className="card">
        <h2>Saved profiles</h2>
        {profiles.length === 0 && <p className="muted">No profiles yet.</p>}
        <ul className="list">
          {profiles.map((p) => (
            <li key={p._id} className={p._id === selectedId ? "item selected" : "item"}>
              <div>
                <strong>{p.role}</strong> <span className="badge">{p.experienceLevel}</span>
                <div className="muted">{p.topics.join(", ")}</div>
              </div>
              <button className="secondary" onClick={() => onSelect(p._id)}>
                {p._id === selectedId ? "Selected" : "Select"}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
