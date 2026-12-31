import React, { useState } from "react";
import { api } from "../services/api.js";

export default function Plans({ goals, plans, run, reload }) {
  const [goalId, setGoal] = useState(""),
    [title, setTitle] = useState(""),
    [notes, setNotes] = useState(""),
    [tasks, setTasks] = useState(""),
    [editing, setEditing] = useState(null);

  const [aiGoalId, setAiGoalId] = useState(""),
    [preview, setPreview] = useState(null),
    [draft, setDraft] = useState(""),
    [aiBusy, setAiBusy] = useState(false),
    [aiError, setAiError] = useState(""),
    [aiNotice, setAiNotice] = useState("");

  function reset() {
    setEditing(null);
    setTitle("");
    setNotes("");
    setTasks("");
  }

  async function submit(e) {
    e.preventDefault();
    const lines = tasks
      .split("\n")
      .map((t) => t.trim())
      .filter(Boolean);
    const prior = plans.find((p) => p._id === editing);
    const body = {
      title,
      generatedPlan: notes,
      tasks: lines.map((title) => {
        const old = prior?.tasks.find((t) => t.title === title);
        return old || { title };
      }),
    };
    if (!editing) body.goalId = goalId;
    if (
      await run(
        editing ? "/plans/" + editing : "/plans",
        editing ? "PATCH" : "POST",
        body,
      )
    )
      reset();
  }

  async function generatePreview() {
    if (aiBusy || !aiGoalId) return;
    setAiBusy(true);
    setAiError("");
    setAiNotice("");
    try {
      const data = await api("/plans/preview", "POST", { goalId: aiGoalId });
      setPreview(data);
      setDraft(data.generatedPlan);
    } catch (err) {
      setPreview(null);
      setDraft("");
      setAiError(err.message);
    } finally {
      setAiBusy(false);
    }
  }

  async function confirmPreview() {
    if (aiBusy || !preview) return;
    setAiBusy(true);
    setAiError("");
    setAiNotice("");
    try {
      await api("/plans/confirm", "POST", {
        goalId: preview.goalId,
        goalVersion: preview.goalVersion,
        generatedPlan: draft,
      });
      setPreview(null);
      setDraft("");
      setAiNotice("Plan saved.");
      await reload();
    } catch (err) {
      setAiError(err.message);
      if (err.status === 409) {
        setPreview(null);
        setDraft("");
        reload().catch(() => {});
      }
    } finally {
      setAiBusy(false);
    }
  }

  function discardPreview() {
    setPreview(null);
    setDraft("");
    setAiError("");
  }

  return (
    <>
      <h1>Study plans</h1>
      <section className="panel">
        <h2>Generate a plan with AI</h2>
        <p>
          Preview a day-wise plan built from a saved goal. Nothing is saved
          until you confirm.
        </p>
        <label>
          Study goal
          <select
            value={aiGoalId}
            disabled={aiBusy}
            onChange={(e) => {
              setAiGoalId(e.target.value);
              discardPreview();
              setAiNotice("");
            }}
          >
            <option value="">Select a goal</option>
            {goals.map((g) => (
              <option key={g._id} value={g._id}>
                {g.subject}
              </option>
            ))}
          </select>
        </label>
        <div className="actions">
          <button
            type="button"
            disabled={!aiGoalId || aiBusy}
            onClick={generatePreview}
          >
            {preview ? "Regenerate preview" : "Preview plan"}
          </button>
        </div>
        {aiBusy && <p role="status">Working…</p>}
        {aiError && (
          <p role="alert" className="error">
            {aiError}
          </p>
        )}
        {aiNotice && <p role="status">{aiNotice}</p>}
        {preview && (
          <div>
            <p>
              <strong>{preview.days}</strong> day(s) ·{" "}
              <strong>{preview.availableHours}</strong> hours available. This
              is a draft: you can edit it before saving.
            </p>
            <label>
              Plan preview
              <textarea
                rows={14}
                value={draft}
                disabled={aiBusy}
                onChange={(e) => setDraft(e.target.value)}
              />
            </label>
            <div className="actions">
              <button
                type="button"
                disabled={aiBusy || !draft.trim()}
                onClick={confirmPreview}
              >
                Confirm and save
              </button>
              <button
                type="button"
                className="secondary"
                disabled={aiBusy}
                onClick={discardPreview}
              >
                Discard
              </button>
            </div>
          </div>
        )}
      </section>
      <section className="panel">
        <h2>{editing ? "Edit plan" : "Create a manual plan"}</h2>
        <form onSubmit={submit}>
          <label>
            Study goal
            <select
              required
              disabled={!!editing}
              value={goalId}
              onChange={(e) => setGoal(e.target.value)}
            >
              <option value="">Select a goal</option>
              {goals.map((g) => (
                <option key={g._id} value={g._id}>
                  {g.subject}
                </option>
              ))}
            </select>
          </label>
          <label>
            Plan title
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label>
            Study notes
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
          <label>
            Tasks (one per line)
            <textarea
              value={tasks}
              onChange={(e) => setTasks(e.target.value)}
            />
          </label>
          <div className="actions">
            <button>{editing ? "Save changes" : "Save plan"}</button>
            {editing && (
              <button type="button" className="secondary" onClick={reset}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>
      <div className="cards">
        {plans.map((p) => {
          const total = p.tasks.length,
            done = p.tasks.filter((t) => t.completed).length;
          return (
            <article key={p._id}>
              <span className="tag">{p.goalId?.subject || "Study plan"}</span>
              <h2>{p.title}</h2>
              <p className="notes">{p.generatedPlan}</p>
              <progress max={total || 1} value={done} />
              <small>
                {done} / {total} tasks completed
              </small>
              {p.tasks.map((t) => (
                <label className="task" key={t._id}>
                  <input
                    type="checkbox"
                    checked={t.completed}
                    onChange={() =>
                      run("/plans/" + p._id, "PATCH", {
                        tasks: p.tasks.map((x) =>
                          x._id === t._id
                            ? { ...x, completed: !x.completed }
                            : x,
                        ),
                      })
                    }
                  />
                  <span>{t.title}</span>
                </label>
              ))}
              <div className="actions">
                <button
                  className="secondary"
                  onClick={() => {
                    setEditing(p._id);
                    setGoal(p.goalId?._id || "");
                    setTitle(p.title);
                    setNotes(p.generatedPlan);
                    setTasks(p.tasks.map((t) => t.title).join("\n"));
                  }}
                >
                  Edit
                </button>
                <button
                  className="danger"
                  onClick={() => {
                    if (confirm("Delete this plan?"))
                      run("/plans/" + p._id, "DELETE");
                  }}
                >
                  Delete
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {!plans.length && <p>No saved plans yet.</p>}
    </>
  );
}
