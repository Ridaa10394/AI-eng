import { useEffect, useState } from "react";
import { api } from "./api.js";
import Profiles from "./pages/Profiles.jsx";
import Practice from "./pages/Practice.jsx";
import History from "./pages/History.jsx";

const TABS = ["Profiles", "Practice", "History"];

function readStored(key, fallback) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [tab, setTab] = useState(() => readStored("tab", "Profiles"));
  const [profiles, setProfiles] = useState([]);
  const [selectedId, setSelectedId] = useState(() => readStored("profileId", ""));
  const [error, setError] = useState("");

  useEffect(() => {
    api.listProfiles().then(setProfiles).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("tab", tab);
      localStorage.setItem("profileId", selectedId);
    } catch {
      return;
    }
  }, [tab, selectedId]);

  const selected = profiles.find((p) => p._id === selectedId) || null;

  function handleCreated(profile) {
    setProfiles((prev) => [profile, ...prev]);
    setSelectedId(profile._id);
  }

  return (
    <div className="app">
      <header>
        <h1>Interview Prep Workspace</h1>
        <nav>
          {TABS.map((t) => (
            <button key={t} className={t === tab ? "tab active" : "tab"} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </nav>
      </header>

      {error && <p className="error">{error}</p>}

      {tab !== "Profiles" && (
        <div className="picker">
          <label>
            Profile
            <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
              <option value="">Select a profile</option>
              {profiles.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.role} ({p.experienceLevel})
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {tab === "Profiles" && (
        <Profiles profiles={profiles} selectedId={selectedId} onSelect={setSelectedId} onCreated={handleCreated} />
      )}
      {tab === "Practice" && <Practice profile={selected} />}
      {tab === "History" && <History profile={selected} />}
    </div>
  );
}
