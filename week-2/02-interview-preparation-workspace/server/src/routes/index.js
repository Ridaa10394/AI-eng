import { Router } from "express";
import {
  createProfile,
  listProfiles,
  listProfileReviews,
  listProfilePracticeSets,
} from "../controllers/profiles.controller.js";
import { generatePracticeSet, reviewAnswer } from "../controllers/practice.controller.js";

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const router = Router();

router.post("/profiles", wrap(createProfile));
router.get("/profiles", wrap(listProfiles));
router.get("/profiles/:id/reviews", wrap(listProfileReviews));
router.get("/profiles/:id/practice", wrap(listProfilePracticeSets));
router.post("/practice/generate", wrap(generatePracticeSet));
router.post("/practice/review", wrap(reviewAnswer));

export default router;
