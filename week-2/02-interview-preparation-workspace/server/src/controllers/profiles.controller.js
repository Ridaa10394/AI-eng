import InterviewProfile, { EXPERIENCE_LEVELS } from "../models/InterviewProfile.js";
import PracticeSet from "../models/PracticeSet.js";
import AnswerReview from "../models/AnswerReview.js";
import { HttpError, assertObjectId, assertText } from "../utils/errors.js";

const MAX_TOPICS = 20;

function parseProfile(body) {
  const role = assertText(body?.role, "role", 100);

  if (!EXPERIENCE_LEVELS.includes(body?.experienceLevel)) {
    throw new HttpError(400, `"experienceLevel" must be one of: ${EXPERIENCE_LEVELS.join(", ")}.`);
  }

  const topics = body?.topics;
  if (
    !Array.isArray(topics) ||
    topics.length === 0 ||
    topics.length > MAX_TOPICS ||
    topics.some((t) => typeof t !== "string" || t.trim() === "" || t.trim().length > 60)
  ) {
    throw new HttpError(400, `"topics" must be a non-empty array (up to ${MAX_TOPICS}) of non-empty strings.`);
  }

  return { role, experienceLevel: body.experienceLevel, topics: topics.map((t) => t.trim()) };
}

export async function findProfileOr404(id) {
  assertObjectId(id, "profileId");
  const profile = await InterviewProfile.findById(id).lean();
  if (!profile) throw new HttpError(404, "Interview profile not found.");
  return profile;
}

export async function createProfile(req, res) {
  const profile = await InterviewProfile.create(parseProfile(req.body));
  res.status(201).json(profile);
}

export async function listProfiles(_req, res) {
  const profiles = await InterviewProfile.find().sort({ createdAt: -1 }).lean();
  res.status(200).json(profiles);
}

export async function listProfileReviews(req, res) {
  await findProfileOr404(req.params.id);
  const reviews = await AnswerReview.find({ profileId: req.params.id }).sort({ createdAt: -1, _id: -1 }).lean();
  res.status(200).json(reviews);
}

export async function listProfilePracticeSets(req, res) {
  await findProfileOr404(req.params.id);
  const sets = await PracticeSet.find({ profileId: req.params.id }).sort({ createdAt: -1, _id: -1 }).lean();
  res.status(200).json(sets);
}
