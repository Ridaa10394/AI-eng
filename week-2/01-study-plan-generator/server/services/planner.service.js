import { llm } from "./llm.service.js";
import {
  STUDY_PLANNER_SYSTEM_PROMPT,
  buildStudyPlannerPrompt,
} from "../prompts/PlanGenerationPrompt.js";

function providerError(message) {
  return Object.assign(new Error(message), { status: 502 });
}

export async function generateStudyPlan(goal, days) {
  const messages = [
    { role: "system", content: STUDY_PLANNER_SYSTEM_PROMPT },
    { role: "user", content: buildStudyPlannerPrompt(goal, days) },
  ];

  let result;
  try {
    result = await llm.invoke(messages);
  } catch (error) {
    throw providerError(`AI provider failed: ${error.name}`);
  }

  const generatedPlan = result.text?.trim();
  if (!generatedPlan) throw providerError("AI returned an empty study plan");

  return generatedPlan;
}
