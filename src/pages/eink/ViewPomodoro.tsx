/**
 * POMODORO VIEW
 *
 * The countdown is the entire page. Everything else is secondary.
 * Works across all three themes via a single unified design —
 * the timer is too dominant to split into per-theme variants.
 *
 * Colour shifts with phase:
 *   Work        → blue  (focus, concentration)
 *   Short break → green (rest, recovery)
 *   Long break  → green (deeper rest)
 *   Paused      → muted (frozen)
 *   Idle        → muted (waiting)
 *
 * Scale (px): 96 · 28 · 18 · 13 · 11 · 9 · 7
 */

import { useState, useEffect, useCallback } from "react";
import type { CalendarEvent } from "./types";
import { fmtClock, fmtDateFull, fmtUntil } from "./types";

const API_BASE = import.meta.env.VITE_EINK_API_URL ?? "http://localhost:3001";

// ── Palette ───────────────────────────────────────────────────────────────────

const C = {
  bg:      "#FFFFFF",
  black:   "#000000",
  muted:   "#888888",
  faint:   "#DDDDDD",
  blue:    "#1A3A8A",   // work   → ACeP blue
  green:   "#1E6B1E",   // break  → ACeP green
  red:     "#CC1A1A",   // urgent → ACeP red
} as const;

const SANS = "'Helvetica Neue', Arial, Helvetica, system-ui, sans-serif";

// ── Types ─────────────────────────────────────────────────────────────────────

type Phase = "work" | "shortBreak" | "longBreak";
type Status = "idle" | "running" | "paused";

interface PomodoroData {
  status: Status;
  phase: Phase;
  session: number;
  task: string;
  timeRemainingMs: number;
  durationMs: number;
  percentComplete: number;
  display: { minutes: string; seconds: string };
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const PHASE_LABEL: Record<Phase, string> = {
  work:       "Working",
  shortBreak: "Short break",
  longBreak:  "Long break",
};

function accentFor(status: Status, phase: Phase): string {
  if (status === "idle" || status === "paused") return C.muted;
  if (phase === "work") return C.blue;
  return C.green;
}

// ── Sub-components ────────────────────────────────────────────────────────────

function SessionDots({ session, phase, status }: { session: number; phase: Phase; status: Status }) {
  const accent = accentFor(status, phase);
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      {[1, 2, 3, 4].map((n) => (
        <div
          key={n}
          style={{
            width: n <= session ? 10 : 8,
            height: n <= session ? 10 : 8,
            borderRadius: "50%",
            background: n <= session ? accent : "transparent",
            border: `1.5px solid ${n <= session ? accent : C.faint}`,
            transition: "all 0.2s",
          }}
        />
      ))}
    </div>
  );
}

function ProgressBar({ percent, phase, status }: { percent: number; phase: Phase; status: Status }) {
  const accent = accentFor(status, phase);
  const segments = 20;
  const filled = Math.round((percent / 100) * segments);

  return (
    <div style={{ display: "flex", gap: 3 }}>
      {Array.from({ length: segments }, (_, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            height: 5,
            background: i < filled ? accent : C.faint,
          }}
        />
      ))}
    </div>
  );
}

function NextEventBar({ events }: { events: CalendarEvent[] }) {
  const next = events.find(
    (e) => !e.isAllDay && new Date(e.endTime) > new Date()
  );
  if (!next) return null;

  return (
    <div style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "6px 20px",
      background: "#F8F8F8",
      borderTop: `1px solid ${C.faint}`,
    }}>
      <span style={{
        fontFamily: SANS,
        fontSize: 11,
        color: C.muted,
        letterSpacing: "0.02em",
      }}>
        Next: <span style={{ color: C.black }}>{next.title}</span>
      </span>
      <span style={{
        fontFamily: SANS,
        fontSize: 11,
        color: C.blue,
        letterSpacing: "0.02em",
      }}>
        {fmtUntil(next.startTime)}
      </span>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function ViewPomodoro({ now }: { now: Date }) {
  const [pom, setPom] = useState<PomodoroData | null>(null);
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  const poll = useCallback(async () => {
    const [pomRes, calRes] = await Promise.allSettled([
      fetch(`${API_BASE}/api/pomodoro`).then((r) => r.json()),
      fetch(`${API_BASE}/api/calendar/today`).then((r) => r.json()),
    ]);
    if (pomRes.status === "fulfilled") setPom(pomRes.value);
    if (calRes.status === "fulfilled") setEvents(calRes.value.events ?? []);
  }, []);

  useEffect(() => {
    poll();
    const t = setInterval(poll, 5_000);
    return () => clearInterval(t);
  }, [poll]);

  // Derive display values
  const status: Status = pom?.status ?? "idle";
  const phase: Phase   = pom?.phase  ?? "work";
  const accent = accentFor(status, phase);

  const minutes = pom?.display.minutes ?? "25";
  const seconds = pom?.display.seconds ?? "00";
  const percent = pom?.percentComplete ?? 0;
  const task    = pom?.task ?? "";
  const session = pom?.session ?? 1;

  const isIdle   = status === "idle";
  const isPaused = status === "paused";

  return (
    <div style={{
      background: C.bg,
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      fontFamily: SANS,
      userSelect: "none",
    }}>
      {/* ── Header ──────────────────────────────────────── */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "10px 20px",
        borderBottom: `1px solid ${C.faint}`,
        flexShrink: 0,
      }}>
        <div>
          <div style={{ fontSize: 7, fontWeight: 700, letterSpacing: "0.28em", color: C.muted, marginBottom: 2 }}>
            POMODORO
          </div>
          <div style={{ fontSize: 11, color: C.black, letterSpacing: "0.04em" }}>
            {fmtDateFull(now).toUpperCase()}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: C.black, lineHeight: 1, letterSpacing: "-0.03em" }}>
            {fmtClock(now)}
          </div>
          <SessionDots session={session} phase={phase} status={status} />
        </div>
      </div>

      {/* ── Phase label ─────────────────────────────────── */}
      <div style={{
        padding: "18px 20px 0",
        flexShrink: 0,
      }}>
        <div style={{
          fontSize: 9,
          fontWeight: 700,
          letterSpacing: "0.3em",
          color: isPaused ? C.muted : accent,
          textTransform: "uppercase",
        }}>
          {isPaused
            ? "Paused"
            : isIdle
            ? "Ready to focus"
            : PHASE_LABEL[phase]}
        </div>
      </div>

      {/* ── Giant countdown ─────────────────────────────── */}
      <div style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 20px",
        gap: 0,
      }}>
        {/* The number */}
        <div style={{
          display: "flex",
          alignItems: "flex-end",
          gap: 0,
          lineHeight: 1,
        }}>
          <span style={{
            fontFamily: SANS,
            fontSize: 96,
            fontWeight: 800,
            color: isIdle || isPaused ? C.faint : accent,
            letterSpacing: "-0.04em",
            fontVariantNumeric: "tabular-nums",
            transition: "color 0.4s",
          }}>
            {minutes}
          </span>
          <span style={{
            fontFamily: SANS,
            fontSize: 72,
            fontWeight: 300,
            color: isIdle || isPaused ? C.faint : accent,
            letterSpacing: "-0.04em",
            paddingBottom: 10,
            margin: "0 2px",
            transition: "color 0.4s",
          }}>
            :
          </span>
          <span style={{
            fontFamily: SANS,
            fontSize: 64,
            fontWeight: 700,
            color: isIdle || isPaused ? C.faint : accent,
            letterSpacing: "-0.03em",
            paddingBottom: 4,
            fontVariantNumeric: "tabular-nums",
            transition: "color 0.4s",
          }}>
            {seconds}
          </span>
        </div>

        {/* Task name */}
        <div style={{
          fontSize: 18,
          fontWeight: 400,
          color: task ? C.black : C.muted,
          fontStyle: task ? "italic" : "normal",
          marginTop: 12,
          textAlign: "center",
          maxWidth: "80%",
          lineHeight: 1.3,
        }}>
          {task || (isIdle ? "No task set" : "")}
        </div>

        {/* Session label */}
        <div style={{
          fontSize: 11,
          color: C.muted,
          marginTop: 8,
          letterSpacing: "0.08em",
        }}>
          Session {session} of 4
          {!isIdle && !isPaused && phase !== "work" && (
            <span style={{ marginLeft: 8, color: C.green }}>
              · {phase === "longBreak" ? "Long break" : "Short break"}
            </span>
          )}
        </div>
      </div>

      {/* ── Progress bar ────────────────────────────────── */}
      <div style={{ padding: "0 20px 16px", flexShrink: 0 }}>
        <ProgressBar percent={percent} phase={phase} status={status} />
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: 6,
          fontSize: 9,
          color: C.muted,
          letterSpacing: "0.1em",
        }}>
          <span>0:00</span>
          <span>
            {phase === "work" ? "25:00" : phase === "shortBreak" ? "5:00" : "15:00"}
          </span>
        </div>
      </div>

      {/* ── Next event reminder ──────────────────────────── */}
      <NextEventBar events={events} />

      {/* ── Footer ──────────────────────────────────────── */}
      <div style={{
        borderTop: `1px solid ${C.faint}`,
        padding: "4px 20px 10px",
        display: "flex",
        justifyContent: "space-between",
        fontSize: 7,
        color: "#BBBBBB",
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        flexShrink: 0,
      }}>
        <span>Eink Monitor · Pomodoro</span>
        <span>Control at :3001/control</span>
      </div>
    </div>
  );
}
