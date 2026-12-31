async function request(path, options) {
  let res;
  try {
    res = await fetch(path, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error("Cannot reach the server.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  listRubrics: () => request("/api/rubrics"),
  createRubric: (body) => request("/api/rubrics", { method: "POST", body: JSON.stringify(body) }),
  listSubmissions: () => request("/api/submissions"),
  createSubmission: (body) => request("/api/submissions", { method: "POST", body: JSON.stringify(body) }),
  listReviews: (submissionId) => request(`/api/submissions/${submissionId}/reviews`),
  generateReview: (submissionId) => request(`/api/submissions/${submissionId}/reviews`, { method: "POST" }),
  approveReview: (reviewId, finalFeedback) =>
    request(`/api/reviews/${reviewId}/approve`, { method: "PATCH", body: JSON.stringify({ finalFeedback }) }),
};
