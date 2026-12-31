import { useEffect, useState } from "react";
import { api } from "../api.js";

function parseQuestions(text) {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^\d+[.)]\s+/.test(line))
    .map((line) => line.replace(/^\d+[.)]\s+/, ""));
}

export default function Practice({ profile }) {
  const [count, setCount] = useState(5);
  const [sets, setSets] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState("");

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [feedback, setFeedback] = useState(null);

  const profileId = profile?._id;

  useEffect(() => {
    setSets([]);
    setFeedback(null);
    setGenError("");
    if (!profileId) return;
    api.listPracticeSets(profileId).then(setSets).catch((e) => setGenError(e.message));
  }, [profileId]);

  if (!profile) return <p className="muted">Select a profile first.</p>;

  async function generate() {
    setGenError("");
    setGenerating(true);
    try {
      const set = await api.generate({ profileId, questionCount: Number(count) });
      setSets((prev) => [set, ...prev]);
    } catch (err) {
      setGenError(err.message);
    } finally {
      setGenerating(false);
    }
  }

  async function submitAnswer(e) {
    e.preventDefault();
    setReviewError("");
    setFeedback(null);
    setReviewing(true);
    try {
      const review = await api.review({ profileId, question, answer });
      setFeedback(review);
      setAnswer("");
    } catch (err) {
      setReviewError(err.message);
    } finally {
      setReviewing(false);
    }
  }

  return (
    <div className="grid">
      <section className="card">
        <h2>Question sets</h2>
        <div className="row">
          <label>
            Number of questions (1-10)
            <input type="number" min="1" max="10" value={count} onChange={(e) => setCount(e.target.value)} />
          </label>
          <button onClick={generate} disabled={generating}>
            {generating ? "Generating..." : "Generate questions"}
          </button>
        </div>
        {genError && <p className="error">{genError}</p>}
        {sets.length === 0 && <p className="muted">No question sets yet.</p>}
        {sets.map((set) => {
          const questions = parseQuestions(set.questionsText);
          return (
            <div key={set._id} className="set">
              <div className="muted">{new Date(set.createdAt).toLocaleString()}</div>
              {questions.length === 0 && <pre>{set.questionsText}</pre>}
              <ul className="list">
                {questions.map((q, i) => (
                  <li key={i} className="item">
                    <span>{q}</span>
                    <button className="secondary" onClick={() => setQuestion(q)}>
                      Answer this
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>

      <section className="card">
        <h2>Answer and get feedback</h2>
        <form onSubmit={submitAnswer}>
          <label>
            Question
            <textarea rows="3" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Pick a question or type your own" />
          </label>
          <label>
            Your answer
            <textarea rows="7" value={answer} onChange={(e) => setAnswer(e.target.value)} />
          </label>
          <button disabled={reviewing}>{reviewing ? "Evaluating..." : "Get feedback"}</button>
          {reviewError && <p className="error">{reviewError}</p>}
        </form>
        {feedback && (
          <div className="feedback">
            <h3>Feedback (saved)</h3>
            <pre>{feedback.feedback}</pre>
          </div>
        )}
      </section>
    </div>
  );
}
