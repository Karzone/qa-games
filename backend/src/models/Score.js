import mongoose from "mongoose";
const scoreSchema = new mongoose.Schema({
  player: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  game:   { type: String, enum: ["bugSmasher", "memory", "sudoku", "tictactoe"], required: true },
  score:  { type: Number, required: true }
}, { timestamps: true });
export default mongoose.model("Score", scoreSchema);
