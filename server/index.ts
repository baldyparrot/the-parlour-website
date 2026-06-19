import "dotenv/config";
import express from "express";
import cors from "cors";
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import messagesRouter from "./routes/messages.js";
import calendarRouter from "./routes/calendar.js";
import briefingRouter from "./routes/briefing.js";
import pomodoroRouter from "./routes/pomodoro.js";
import viewRouter from "./routes/view.js";

const __dir = dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = Number(process.env.PORT ?? 3001);

app.use(cors({ origin: "*" }));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Control panel — simple HTML page to switch views and control Pomodoro
app.get("/control", (_req, res) => {
  const html = readFileSync(join(__dir, "control.html"), "utf8");
  res.setHeader("Content-Type", "text/html");
  res.send(html);
});

app.use("/api/messages",  messagesRouter);
app.use("/api/calendar",  calendarRouter);
app.use("/api/briefing",  briefingRouter);
app.use("/api/pomodoro",  pomodoroRouter);
app.use("/api/view",      viewRouter);

app.listen(PORT, () => {
  console.log(`E-ink monitor server  →  http://localhost:${PORT}`);
  console.log(`  Control panel       →  http://localhost:${PORT}/control`);
  console.log(`  GET  /api/messages/urgent`);
  console.log(`  GET  /api/calendar/today`);
  console.log(`  GET  /api/briefing/next-meeting`);
  console.log(`  GET  /api/pomodoro`);
});
