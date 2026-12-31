import { useState } from "react";
import { api } from "../api.js";

const MOCK_RUBRIC = {
  title: "REST API Mini Project",
  assignmentInstructions:
    "Build a small REST API with Express that manages a collection of resources. The API must validate incoming data, return meaningful HTTP status codes and error messages, and keep routing, business logic and data access in separate modules.",
  criteria: [
    { name: "Functionality", description: "The API implements the required endpoints and they behave as described." },
    { name: "Validation", description: "Incoming data is checked and invalid requests are rejected with clear errors." },
    { name: "Error handling", description: "Failures are handled gracefully with appropriate status codes and no leaked internals." },
    { name: "Code organization", description: "Code is split into clear modules with sensible naming and separation of concerns." },
  ],
};

const emptyCriterion = () => ({ name: "", description: "" });

export default function RubricForm({ rubrics, onCreated }) {
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [criteria, setCriteria] = useState([emptyCriterion()]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function updateCriterion(index, field, value) {
    setCriteria((prev) => prev.map((c, i) => (i === index ? { ...c, [field]: value } : c)));
  }

  function fillMock() {
    setTitle(MOCK_RUBRIC.title);
    setInstructions(MOCK_RUBRIC.assignmentInstructions);
    setCriteria(MOCK_RUBRIC.criteria);
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const rubric = await api.createRubric({ title, assignmentInstructions: instructions, criteria });
      onCreated(rubric);
      setTitle("");
      setInstructions("");
      setCriteria([emptyCriterion()]);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card">
      <div className="row between">
        <h2>Rubrics ({rubrics.length})</h2>
        <button type="button" className="secondary" onClick={fillMock}>
          Fill mock rubric
        </button>
      </div>
      <form onSubmit={submit}>
        <label>
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label>
          Assignment instructions
          <textarea rows="3" value={instructions} onChange={(e) => setInstructions(e.target.value)} />
        </label>
        <div className="criteria">
          {criteria.map((c, i) => (
            <div key={i} className="criterion">
              <input placeholder="Criterion name" value={c.name} onChange={(e) => updateCriterion(i, "name", e.target.value)} />
              <input
                placeholder="Description"
                value={c.description}
                onChange={(e) => updateCriterion(i, "description", e.target.value)}
              />
              {criteria.length > 1 && (
                <button type="button" className="secondary" onClick={() => setCriteria((prev) => prev.filter((_, j) => j !== i))}>
                  Remove
                </button>
              )}
            </div>
          ))}
          <button type="button" className="secondary" onClick={() => setCriteria((prev) => [...prev, emptyCriterion()])}>
            Add criterion
          </button>
        </div>
        <button disabled={busy}>{busy ? "Saving..." : "Save rubric"}</button>
        {error && <p className="error">{error}</p>}
      </form>
    </section>
  );
}
