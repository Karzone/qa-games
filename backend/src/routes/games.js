import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { submitScore, topScores } from "../controllers/gameController.js";
const r = Router();
r.get("/scores", requireAuth, topScores);
r.post("/scores", requireAuth, submitScore);
export default r;
