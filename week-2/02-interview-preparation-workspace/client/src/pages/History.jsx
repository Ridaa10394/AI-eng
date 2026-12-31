import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function History({ profile }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const profileId = profile?._id;

  useEffect(() => {
    setReviews([]);
    setError("");
    if (!profileId) return;
    setLoading(true);
    api
      .listReviews(profileId)
      .then(setReviews)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [profileId]);

  if (!profile) return <p className="muted">Select a profile first.</p>;

  return (
    <section className="card">
      <h2>Feedback history</h2>
      {loading && <p className="muted">Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && reviews.length === 0 && <p className="muted">No reviews saved yet.</p>}
      {reviews.map((r) => (
        <article key={r._id} className="review">
          <div className="muted">{new Date(r.createdAt).toLocaleString()}</div>
          <h3>{r.question}</h3>
          <h4>Your answer</h4>
          <pre>{r.answer}</pre>
          <h4>Feedback</h4>
          <pre>{r.feedback}</pre>
        </article>
      ))}
    </section>
  );
}
