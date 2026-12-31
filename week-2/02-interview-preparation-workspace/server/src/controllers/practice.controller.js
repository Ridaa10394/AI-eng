import PracticeSet from "../models/PracticeSet.js";
import AnswerReview from "../models/AnswerReview.js";
import { findProfileOr404 } from "./profiles.controller.js";
import { generateText } from "../services/llm.service.js";
import { INTERVIEWER_SYSTEM_PROMPT, buildInterviewerMessage } from "../prompts/interviewer.prompt.js";
import { EVALUATOR_SYSTEM_PROMPT, buildEvaluatorMessage } from "../prompts/evaluator.prompt.js";
import { HttpError, assertObjectId, assertText } from "../utils/errors.js";

export async function generatePracticeSet(req, res) {
  const profileId = assertObjectId(req.body?.profileId, "profileId");

  const questionCount = req.body?.questionCount;
  if (!Number.isInteger(questionCount) || questionCount < 1 || questionCount > 10) {
    throw new HttpError(400, `"questionCount" must be an integer between 1 and 10.`);
  }

  const profile = await findProfileOr404(profileId);

  const questionsText = await generateText(
    INTERVIEWER_SYSTEM_PROMPT,
    buildInterviewerMessage(profile, questionCount)
  );

  const practiceSet = await PracticeSet.create({ profileId, questionsText });
  res.status(201).json(practiceSet);
}

export async function reviewAnswer(req, res) {
  const profileId = assertObjectId(req.body?.profileId, "profileId");
  const question = assertText(req.body?.question, "question", 1000);
  const answer = assertText(req.body?.answer, "answer", 5000);

  const profile = await findProfileOr404(profileId);

  const feedback = await generateText(
    EVALUATOR_SYSTEM_PROMPT,
    buildEvaluatorMessage(profile, question, answer)
  );

  const review = await AnswerReview.create({ profileId, question, answer, feedback });
  res.status(201).json(review);
}
