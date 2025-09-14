import Score from "../models/Score.js";
export async function submitScore(req, res) {
  const { game, score } = req.body;
  if (!game || typeof score !== "number") return res.status(400).json({ error: "Invalid payload" });
  const doc = await Score.create({ player: req.user.id, game, score });
  res.json({ ok: true, id: doc._id });
}
export async function topScores(req, res) {
  const { game } = req.query;
  const q = game ? { game } : {};
  const rows = await Score.find(q).sort({ score: -1 }).limit(20).populate("player","name email role");
  res.json(rows);
}
