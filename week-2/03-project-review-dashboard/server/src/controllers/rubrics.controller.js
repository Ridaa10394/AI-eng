import Rubric from "../models/Rubric.js";
import { HttpError, assertObjectId, assertText } from "../utils/errors.js";

const MAX_CRITERIA = 15;

function parseRubric(body) {
  const title = assertText(body?.title, "title", 150);
  const assignmentInstructions = assertText(body?.assignmentInstructions, "assignmentInstructions", 3000);

  const criteria = body?.criteria;
  if (!Array.isArray(criteria) || criteria.length === 0 || criteria.length > MAX_CRITERIA) {
    throw new HttpError(400, `"criteria" must be a non-empty array of up to ${MAX_CRITERIA} items.`);
  }

  return {
    title,
    assignmentInstructions,
    criteria: criteria.map((c, i) => ({
      name: assertText(c?.name, `criteria[${i}].name`, 100),
      description: assertText(c?.description, `criteria[${i}].description`, 500),
    })),
  };
}

export async function findRubricOr404(id) {
  assertObjectId(id, "rubricId");
  const rubric = await Rubric.findById(id).lean();
  if (!rubric) throw new HttpError(404, "Rubric not found.");
  return rubric;
}

export async function createRubric(req, res) {
  const rubric = await Rubric.create(parseRubric(req.body));
  res.status(201).json(rubric);
}

export async function listRubrics(_req, res) {
  const rubrics = await Rubric.find().sort({ createdAt: -1 }).lean();
  res.status(200).json(rubrics);
}
