import { Router } from "express";
import { createRubric, listRubrics } from "../controllers/rubrics.controller.js";
import { createSubmission, listSubmissions } from "../controllers/submissions.controller.js";
import { generateReview, listReviews, approveReview } from "../controllers/reviews.controller.js";

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const router = Router();

router.post("/rubrics", wrap(createRubric));
router.get("/rubrics", wrap(listRubrics));
router.post("/submissions", wrap(createSubmission));
router.get("/submissions", wrap(listSubmissions));
router.post("/submissions/:id/reviews", wrap(generateReview));
router.get("/submissions/:id/reviews", wrap(listReviews));
router.patch("/reviews/:id/approve", wrap(approveReview));

export default router;
