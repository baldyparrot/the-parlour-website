import { Router, Request, Response } from "express";
import { getUrgentMessages } from "../lib/imessage.js";

const router = Router();

router.get("/urgent", (_req: Request, res: Response) => {
  try {
    const messages = getUrgentMessages(240, 1);
    res.json({
      messages,
      fetchedAt: new Date().toISOString(),
      count: messages.length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    // Return empty rather than 500 so the dashboard still renders
    res.json({
      messages: [],
      fetchedAt: new Date().toISOString(),
      count: 0,
      error: message,
    });
  }
});

export default router;
