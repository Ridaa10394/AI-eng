import { useEffect, useState } from "react";
import { api } from "../api.js";

function ReviewCard({ review, onApproved }) {
  const [text, setText] = useState(review.draftFeedback);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function approve() {
    setError("");
    setBusy(true);
    try {
      const updated = await api.approveReview(review._id, text);
      onApproved(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const approved = review.status === "approved";

  return (
    <article className="review">
      <div className="row between">
        <span className={approved ? "badge ok" : "badge"}>{review.status}</span>
        <span className="muted">{new Date(review.createdAt).toLocaleString()}</span>
      </div>

      {approved ? (
        <>
          <h4>Approved feedback</h4>
          <pre>{review.finalFeedback}</pre>
          <details>
            <summary>Original AI draft</summary>
            <pre>{review.draftFeedback}</pre>
          </details>
        </>
      ) : (
        <>
          <h4>AI draft (edit before approving)</h4>
          <textarea rows="12" value={text} onChange={(e) => setText(e.target.value)} />
          <div className="row">
            <button onClick={approve} disabled={busy || !text.trim()}>
              {busy ? "Approving..." : "Approve and release"}
            </button>
          </div>
          {error && <p className="error">{error}</p>}
        </>
      )}
    </article>
  );
}

export default function ReviewPanel({ submission, onApproved }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .listReviews(submission._id)
      .then(setReviews)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [submission._id]);

  async function generate() {
    setError("");
    setGenerating(true);
    try {
      const review = await api.generateReview(submission._id);
      setReviews((prev) => [review, ...prev]);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  }

  function handleApproved(updated) {
    setReviews((prev) => prev.map((r) => (r._id === updated._id ? updated : r)));
    onApproved();
  }

  return (
    <section className="card">
      <div className="row between">
        <h2>{submission.projectName}</h2>
        <button onClick={generate} disabled={generating}>
          {generating ? "Generating draft..." : "Generate AI draft review"}
        </button>
      </div>
      <h4>Summary</h4>
      <pre>{submission.summary}</pre>
      {submission.codeExcerpt && (
        <>
          <h4>Code excerpt</h4>
          <pre className="mono">{submission.codeExcerpt}</pre>
        </>
      )}

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading reviews...</p>}
      {!loading && reviews.length === 0 && <p className="muted">No reviews yet.</p>}
      {reviews.map((r) => (
        <ReviewCard key={`${r._id}-${r.status}`} review={r} onApproved={handleApproved} />
      ))}
    </section>
  );
}
