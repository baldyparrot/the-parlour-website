import { Router, Request, Response } from "express";

// Shared view state — persists in memory while server runs
export type ViewName = "dashboard" | "pomodoro" | "calendar";

let currentView: ViewName = "dashboard";

export function getView(): ViewName { return currentView; }
export function setView(v: ViewName) { currentView = v; }

const VIEWS: ViewName[] = ["dashboard", "pomodoro", "calendar"];

const router = Router();

router.get("/", (_req: Request, res: Response) => {
  res.json({ view: currentView, available: VIEWS });
});

router.post("/", (req: Request, res: Response) => {
  const { view } = req.body as { view?: ViewName };
  if (view && VIEWS.includes(view)) {
    currentView = view;
    res.json({ ok: true, view: currentView });
  } else {
    res.status(400).json({ error: "Invalid view. Choose: " + VIEWS.join(", ") });
  }
});

// Cycle to next — used by the Pi's physical button
router.post("/cycle", (_req: Request, res: Response) => {
  const idx = VIEWS.indexOf(currentView);
  currentView = VIEWS[(idx + 1) % VIEWS.length];
  res.json({ ok: true, view: currentView });
});

export default router;
