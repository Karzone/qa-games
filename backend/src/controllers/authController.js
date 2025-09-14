import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { jwtConfig, allowedEmailDomain } from "../config/auth.js";

/** exact or subdomain match */
function isAllowedDomainEmail(email) {
  const domain = (email?.split("@")[1] || "").toLowerCase();
  const allowed = (allowedEmailDomain || "").toLowerCase();
  return domain === allowed || domain.endsWith(`.${allowed}`);
}

export async function signup(req, res) {
  try {
    const { email, name, password, inviteCode } = req.body;
    if (!email || !name || !password) return res.status(400).json({ error: "Missing fields" });
    if (!email.includes("@")) return res.status(400).json({ error: "Invalid email" });

    if (!isAllowedDomainEmail(email)) {
      return res.status(403).json({ error: "Email domain not allowed" });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ error: "User exists" });

    const passwordHash = await bcrypt.hash(password, 10);
    const role = inviteCode === process.env.ADMIN_INVITE_CODE ? "admin" : "user";
    const user = await User.create({
      email: email.toLowerCase(),
      name,
      role,
      passwordHash,
    });

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, name: user.name },
      jwtConfig.secret,
      { expiresIn: jwtConfig.expiresIn }
    );
    res.json({ token, user: { id: user._id, email: user.email, role: user.role, name: user.name } });
  } catch (e) {
    res.status(500).json({ error: "Signup failed" });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase() });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    if (!isAllowedDomainEmail(user.email)) {
      return res.status(403).json({ error: "Email domain not allowed" });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, name: user.name },
      jwtConfig.secret,
      { expiresIn: jwtConfig.expiresIn }
    );
    res.json({ token, user: { id: user._id, email: user.email, role: user.role, name: user.name } });
  } catch (e) {
    res.status(500).json({ error: "Login failed" });
  }
}
