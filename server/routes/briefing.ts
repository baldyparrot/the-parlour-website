import { Router, Request, Response } from "express";
import { getTodayEvents } from "../lib/gcal.js";
import { generateBriefing } from "../lib/claude.js";

const router = Router();

router.get("/next-meeting", async (_req: Request, res: Response) => {
  try {
    const events = await getTodayEvents();
    const nextEvent = events.find((e) => e.isNext);

    if (!nextEvent) {
      res.json({ briefing: null, message: "No upcoming meetings today" });
      return;
    }

    const briefing = await generateBriefing(nextEvent);
    res.json({ briefing, fetchedAt: new Date().toISOString() });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ error: message, briefing: null });
  }
});

export default router;
