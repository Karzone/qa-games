import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { listLinks, createLink, updateLink, deleteLink } from "../controllers/toolsController.js";

const r = Router();

// Everyone logged-in can view
r.get("/links", requireAuth, listLinks);

// Admin-only changes
r.post("/links", requireAuth, requireAdmin, createLink);
r.put("/links/:id", requireAuth, requireAdmin, updateLink);
r.delete("/links/:id", requireAuth, requireAdmin, deleteLink);

export default r;
