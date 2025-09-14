import mongoose from "mongoose";
const tournamentSchema = new mongoose.Schema({
  name: String,
  season: Number,
  status: { type: String, enum: ["upcoming","running","completed"], default: "upcoming" },
  game: { type: String, enum: ["bugSmasher", "memory", "sudoku", "tictactoe"], required: true },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  results: Object
}, { timestamps: true });
export default mongoose.model("Tournament", tournamentSchema);
