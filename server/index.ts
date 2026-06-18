import "dotenv/config";
import express from "express";
import cors from "cors";
import messagesRouter from "./routes/messages.js";
import calendarRouter from "./routes/calendar.js";
import briefingRouter from "./routes/briefing.js";

const app = express();
const PORT = Number(process.env.PORT ?? 3001);

app.use(cors({ origin: "*" }));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

app.use("/api/messages", messagesRouter);
app.use("/api/calendar", calendarRouter);
app.use("/api/briefing", briefingRouter);

app.listen(PORT, () => {
  console.log(`E-ink monitor server running on http://localhost:${PORT}`);
  console.log(`  GET /api/messages/urgent`);
  console.log(`  GET /api/calendar/today`);
  console.log(`  GET /api/briefing/next-meeting`);
});
