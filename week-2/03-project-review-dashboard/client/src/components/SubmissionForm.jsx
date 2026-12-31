import { useState } from "react";
import { api } from "../api.js";

export default function SubmissionForm({ rubrics, onCreated }) {
  const [rubricId, setRubricId] = useState("");
  const [projectName, setProjectName] = useState("");
  const [summary, setSummary] = useState("");
  const [codeExcerpt, setCodeExcerpt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const submission = await api.createSubmission({ rubricId, projectName, summary, codeExcerpt });
      onCreated(submission);
      setProjectName("");
      setSummary("");
      setCodeExcerpt("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card">
      <h2>New submission</h2>
      <form onSubmit={submit}>
        <label>
          Rubric
          <select value={rubricId} onChange={(e) => setRubricId(e.target.value)}>
            <option value="">Select a rubric</option>
            {rubrics.map((r) => (
              <option key={r._id} value={r._id}>
                {r.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Project name
          <input value={projectName} onChange={(e) => setProjectName(e.target.value)} />
        </label>
        <label>
          Summary (synthetic data only)
          <textarea rows="4" value={summary} onChange={(e) => setSummary(e.target.value)} />
        </label>
        <label>
          Code excerpt (optional)
          <textarea rows="6" className="mono" value={codeExcerpt} onChange={(e) => setCodeExcerpt(e.target.value)} />
        </label>
        <button disabled={busy}>{busy ? "Saving..." : "Save submission"}</button>
        {error && <p className="error">{error}</p>}
      </form>
    </section>
  );
}
