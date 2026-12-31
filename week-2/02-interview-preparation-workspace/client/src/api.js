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
  listProfiles: () => request("/api/profiles"),
  createProfile: (body) => request("/api/profiles", { method: "POST", body: JSON.stringify(body) }),
  generate: (body) => request("/api/practice/generate", { method: "POST", body: JSON.stringify(body) }),
  review: (body) => request("/api/practice/review", { method: "POST", body: JSON.stringify(body) }),
  listReviews: (id) => request(`/api/profiles/${id}/reviews`),
  listPracticeSets: (id) => request(`/api/profiles/${id}/practice`),
};
