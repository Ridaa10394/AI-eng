import { useCallback, useEffect, useState } from "react";
import { api } from "./api.js";
import RubricForm from "./components/RubricForm.jsx";
import SubmissionForm from "./components/SubmissionForm.jsx";
import ReviewPanel from "./components/ReviewPanel.jsx";

function readStored(key) {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export default function App() {
  const [rubrics, setRubrics] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selectedId, setSelectedId] = useState(() => readStored("submissionId"));
  const [error, setError] = useState("");

  const refreshSubmissions = useCallback(() => {
    api.listSubmissions().then(setSubmissions).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    api.listRubrics().then(setRubrics).catch((e) => setError(e.message));
    refreshSubmissions();
  }, [refreshSubmissions]);

  useEffect(() => {
    try {
      localStorage.setItem("submissionId", selectedId);
    } catch {
      return;
    }
  }, [selectedId]);

  const selected = submissions.find((s) => s._id === selectedId) || null;

  return (
    <div className="app">
      <header>
        <h1>Project Review Dashboard</h1>
        <span className="muted">Drafts are AI-generated. Nothing is released until you approve it.</span>
      </header>

      {error && <p className="error">{error}</p>}

      <div className="layout">
        <div className="column">
          <RubricForm rubrics={rubrics} onCreated={(r) => setRubrics((prev) => [r, ...prev])} />
          <SubmissionForm
            rubrics={rubrics}
            onCreated={(s) => {
              refreshSubmissions();
              setSelectedId(s._id);
            }}
          />
        </div>

        <div className="column">
          <section className="card">
            <h2>Submissions</h2>
            {submissions.length === 0 && <p className="muted">No submissions yet.</p>}
            <ul className="list">
              {submissions.map((s) => (
                <li key={s._id} className={s._id === selectedId ? "item selected" : "item"}>
                  <div>
                    <strong>{s.projectName}</strong>{" "}
                    <span className={s.status === "reviewed" ? "badge ok" : "badge"}>{s.status}</span>
                    <div className="muted">Rubric: {s.rubricId?.title ?? "unknown"}</div>
                  </div>
                  <button className="secondary" onClick={() => setSelectedId(s._id)}>
                    {s._id === selectedId ? "Open" : "Review"}
                  </button>
                </li>
              ))}
            </ul>
          </section>

          {selected && <ReviewPanel key={selected._id} submission={selected} onApproved={refreshSubmissions} />}
        </div>
      </div>
    </div>
  );
}
