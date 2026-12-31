import Review from "../models/Review.js";
import Submission from "../models/Submission.js";
import { findSubmissionOr404 } from "./submissions.controller.js";
import { findRubricOr404 } from "./rubrics.controller.js";
import { generateText } from "../services/llm.service.js";
import { REVIEWER_SYSTEM_PROMPT, buildReviewerMessage } from "../prompts/reviewer.prompt.js";
import { HttpError, assertObjectId, assertText } from "../utils/errors.js";

export async function generateReview(req, res) {
  const submission = await findSubmissionOr404(req.params.id);
  const rubric = await findRubricOr404(String(submission.rubricId));

  const draftFeedback = await generateText(
    REVIEWER_SYSTEM_PROMPT,
    buildReviewerMessage(rubric, submission)
  );

  const review = await Review.create({ submissionId: submission._id, draftFeedback, status: "draft" });
  res.status(201).json(review);
}

export async function listReviews(req, res) {
  await findSubmissionOr404(req.params.id);
  const reviews = await Review.find({ submissionId: req.params.id }).sort({ createdAt: -1, _id: -1 }).lean();
  res.status(200).json(reviews);
}

export async function approveReview(req, res) {
  const reviewId = assertObjectId(req.params.id, "reviewId");
  const finalFeedback = assertText(req.body?.finalFeedback, "finalFeedback", 5000);

  const approved = await Review.findOneAndUpdate(
    { _id: reviewId, status: "draft" },
    { $set: { finalFeedback, status: "approved" } },
    { new: true }
  ).lean();

  if (!approved) {
    const existing = await Review.findById(reviewId).lean();
    if (!existing) throw new HttpError(404, "Review not found.");
    throw new HttpError(409, "This review has already been approved.");
  }

  await Submission.updateOne({ _id: approved.submissionId }, { $set: { status: "reviewed" } });
  res.status(200).json(approved);
}
