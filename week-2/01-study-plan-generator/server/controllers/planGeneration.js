import StudyGoal from "../models/StudyGoal.js";
import StudyPlan from "../models/StudyPlan.js";
import { generateStudyPlan } from "../services/planner.service.js";
import { checkPlanWindow } from "../services/dates.service.js";

const OBJECT_ID = /^[a-f0-9]{24}$/i;
const MAX_PLAN_LENGTH = 50000;

function fail(res, error) {
  const status = error.status ?? 500;
  if (status === 500) console.error("Plan generation error:", error.name);
  const message = status === 500 ? "Server error while processing the study plan" : error.message;
  return res.status(status).json({ error: message });
}

function reject(status, message) {
  return Object.assign(new Error(message), { status });
}

function requireGoalId(goalId) {
  if (typeof goalId !== "string" || !OBJECT_ID.test(goalId)) {
    throw reject(400, "A valid goal ID is required");
  }
}

async function loadGoal(goalId) {
  const goal = await StudyGoal.findById(goalId);
  if (!goal) throw reject(404, "Study goal not found");
  return goal;
}

function requireWindow(goal) {
  const window = checkPlanWindow(goal.deadline);
  if (!window.ok) throw reject(400, window.error);
  return window.days;
}

export async function previewPlan(req, res) {
  try {
    const { goalId } = req.body ?? {};
    requireGoalId(goalId);

    const goal = await loadGoal(goalId);
    const days = requireWindow(goal);

    const generatedPlan = await generateStudyPlan(goal, days);

    return res.status(200).json({
      goalId: goal._id,
      days,
      availableHours: days * goal.hoursPerDay,
      goalVersion: goal.updatedAt.toISOString(),
      generatedPlan,
    });
  } catch (error) {
    return fail(res, error);
  }
}

export async function confirmPlan(req, res) {
  try {
    const { goalId, goalVersion, generatedPlan } = req.body ?? {};
    requireGoalId(goalId);

    if (typeof goalVersion !== "string" || Number.isNaN(Date.parse(goalVersion))) {
      throw reject(400, "A valid goalVersion from the preview is required");
    }
    if (typeof generatedPlan !== "string" || !generatedPlan.trim()) {
      throw reject(400, "generatedPlan must be non-empty text");
    }
    if (generatedPlan.length > MAX_PLAN_LENGTH) {
      throw reject(400, `generatedPlan must be at most ${MAX_PLAN_LENGTH} characters`);
    }

    const goal = await loadGoal(goalId);
    requireWindow(goal);

    if (goal.updatedAt.toISOString() !== new Date(goalVersion).toISOString()) {
      throw reject(409, "The study goal changed after this preview. Generate a new preview.");
    }

    const plan = await StudyPlan.create({
      goalId: goal._id,
      title: `AI Study Plan: ${goal.subject}`.slice(0, 120),
      generatedPlan: generatedPlan.trim(),
      source: "ai",
      tasks: [],
    });

    return res.status(201).json(plan);
  } catch (error) {
    return fail(res, error);
  }
}
