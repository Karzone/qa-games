import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { topScores } from "../controllers/gameController.js";
const r = Router();
r.get("/", requireAuth, topScores);
export default r;
