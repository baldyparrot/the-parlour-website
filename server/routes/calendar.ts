import { Router, Request, Response } from "express";
import { getTodayEvents } from "../lib/gcal.js";

const router = Router();

router.get("/today", async (_req: Request, res: Response) => {
  try {
    const events = await getTodayEvents();
    res.json({
      events,
      fetchedAt: new Date().toISOString(),
      count: events.length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ error: message, events: [] });
  }
});

export default router;
