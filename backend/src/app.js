import "dotenv/config.js";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import http from "http";
import { Server } from "socket.io";
import { connectDB } from "./config/database.js";
import authRoutes from "./routes/auth.js";
import llmRoutes from "./routes/llm.js";
import toolsRoutes from "./routes/tools.js";
import gameRoutes from "./routes/games.js";
import adminRoutes from "./routes/admin.js";
import { initSocket } from "./services/socketService.js";

const app = express();

// ---- CORS configuration (single source of truth) ----
const allowList = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map(s => s.trim())
  .filter(Boolean);

const corsOptions = {
  origin(origin, cb) {
    if (!origin) return cb(null, true); // same-origin / curl / server-to-server
    if (allowList.includes(origin)) return cb(null, true);
    return cb(new Error(`CORS: origin not allowed: ${origin}`));
  },
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};

app.use(express.json({ limit: "1mb" }));

// Preflight early response
app.options("*", cors(corsOptions));
// Apply CORS globally
app.use(cors(corsOptions));

// Expose headers optionally
app.use((req, res, next) => {
  res.setHeader("Access-Control-Expose-Headers", "*");
  next();
});

// Lightweight request logger (can be toggled off later)
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Health check
app.get("/health", (req, res) => res.json({ ok: true }));

// ✅ Mount API routes
app.use("/auth", authRoutes);
app.use("/llm", llmRoutes);
app.use("/tools", toolsRoutes);

app.use(cookieParser());
app.get("/", (_req, res) => res.json({ ok: true, service: "qa-break-room-api" }));
app.use("/api/auth", authRoutes);
app.use("/api", gameRoutes);
app.use("/api/admin", adminRoutes);
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: allowList, credentials: true } });
initSocket(io);
const PORT = process.env.PORT || 4000;
connectDB(process.env.MONGODB_URI)
  .then(() => server.listen(PORT, () => console.log(`🚀 API http://localhost:${PORT}`)))
  .catch((e) => { console.error("DB error", e); process.exit(1); });

  
export default app;