import { Router, Request, Response } from "express";

// ── State machine ─────────────────────────────────────────────────────────────

export type Phase = "work" | "shortBreak" | "longBreak";
export type Status = "idle" | "running" | "paused";

interface State {
  status: Status;
  phase: Phase;
  session: number;    // 1–4
  task: string;
  startedAt: number | null;  // epoch ms when current period began
  elapsedMs: number;         // ms accumulated before last pause
}

const DURATION: Record<Phase, number> = {
  work:       25 * 60 * 1000,
  shortBreak:  5 * 60 * 1000,
  longBreak:  15 * 60 * 1000,
};

const s: State = {
  status: "idle",
  phase: "work",
  session: 1,
  task: "",
  startedAt: null,
  elapsedMs: 0,
};

function elapsedMs(): number {
  if (s.status !== "running" || s.startedAt === null) return s.elapsedMs;
  return s.elapsedMs + (Date.now() - s.startedAt);
}

function remainingMs(): number {
  return Math.max(0, DURATION[s.phase] - elapsedMs());
}

/** Auto-advance when a phase completes. Called on every GET. */
function tick() {
  if (s.status !== "running" || remainingMs() > 0) return;

  if (s.phase === "work") {
    // Work complete → start break automatically
    const longBreak = s.session >= 4;
    s.phase = longBreak ? "longBreak" : "shortBreak";
    s.elapsedMs = 0;
    s.startedAt = Date.now();
    // session increments when the NEXT work period starts
  } else {
    // Break complete → go idle, ready for next work session
    const wasLong = s.phase === "longBreak";
    s.phase = "work";
    s.status = "idle";
    s.elapsedMs = 0;
    s.startedAt = null;
    s.session = wasLong ? 1 : s.session < 4 ? s.session + 1 : 1;
  }
}

// ── Routes ────────────────────────────────────────────────────────────────────

const router = Router();

router.get("/", (_req: Request, res: Response) => {
  tick();
  const rem = remainingMs();
  const dur = DURATION[s.phase];
  const pct = Math.min(100, ((dur - rem) / dur) * 100);
  const mins = Math.floor(rem / 60000);
  const secs = Math.floor((rem % 60000) / 1000);

  res.json({
    status:   s.status,
    phase:    s.phase,
    session:  s.session,
    task:     s.task,
    timeRemainingMs: rem,
    durationMs:      dur,
    percentComplete: pct,
    display: {
      minutes: String(mins).padStart(2, "0"),
      seconds: String(secs).padStart(2, "0"),
    },
  });
});

router.post("/start", (req: Request, res: Response) => {
  const { task } = req.body as { task?: string };
  if (task !== undefined) s.task = task;

  if (s.status === "paused") {
    s.startedAt = Date.now();
    s.status = "running";
  } else if (s.status === "idle") {
    s.elapsedMs = 0;
    s.startedAt = Date.now();
    s.status = "running";
  }
  res.json({ ok: true, status: s.status });
});

router.post("/pause", (_req: Request, res: Response) => {
  if (s.status === "running" && s.startedAt !== null) {
    s.elapsedMs += Date.now() - s.startedAt;
    s.startedAt = null;
    s.status = "paused";
  }
  res.json({ ok: true });
});

router.post("/skip", (_req: Request, res: Response) => {
  const wasRunning = s.status === "running";
  if (s.phase === "work") {
    s.phase = s.session >= 4 ? "longBreak" : "shortBreak";
  } else {
    const wasLong = s.phase === "longBreak";
    s.phase = "work";
    s.session = wasLong ? 1 : s.session < 4 ? s.session + 1 : 1;
  }
  s.elapsedMs = 0;
  s.startedAt = wasRunning ? Date.now() : null;
  if (!wasRunning) s.status = "idle";
  res.json({ ok: true });
});

router.post("/reset", (_req: Request, res: Response) => {
  s.status  = "idle";
  s.phase   = "work";
  s.session = 1;
  s.task    = "";
  s.elapsedMs  = 0;
  s.startedAt  = null;
  res.json({ ok: true });
});

export default router;
