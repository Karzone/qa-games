import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
  email: { type: String, unique: true, required: true, lowercase: true, trim: true },
  name:  { type: String, required: true },
  role:  { type: String, enum: ["user", "admin"], default: "user" },
  passwordHash: { type: String, required: true }
}, { timestamps: true });
export default mongoose.model("User", userSchema);
