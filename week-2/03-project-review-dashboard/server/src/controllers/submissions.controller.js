import Submission from "../models/Submission.js";
import { findRubricOr404 } from "./rubrics.controller.js";
import { HttpError, assertObjectId, assertText, assertOptionalText } from "../utils/errors.js";

export async function findSubmissionOr404(id) {
  assertObjectId(id, "submissionId");
  const submission = await Submission.findById(id).lean();
  if (!submission) throw new HttpError(404, "Submission not found.");
  return submission;
}

export async function createSubmission(req, res) {
  const rubricId = assertObjectId(req.body?.rubricId, "rubricId");
  const projectName = assertText(req.body?.projectName, "projectName", 150);
  const summary = assertText(req.body?.summary, "summary", 5000);
  const codeExcerpt = assertOptionalText(req.body?.codeExcerpt, "codeExcerpt", 8000);

  await findRubricOr404(rubricId);

  const submission = await Submission.create({ rubricId, projectName, summary, codeExcerpt });
  res.status(201).json(submission);
}

export async function listSubmissions(_req, res) {
  const submissions = await Submission.find()
    .sort({ createdAt: -1 })
    .populate("rubricId", "title")
    .lean();
  res.status(200).json(submissions);
}
