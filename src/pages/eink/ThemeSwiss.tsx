/**
 * SWISS GRID
 *
 * International Typographic Style. The clock dominates the page.
 * The next meeting is the hero — large, unambiguous, always above the fold.
 * Everything else is subordinate: compact list, red alert strip, briefing footnote.
 *
 * Typographic scale  (px): 80 · 30 · 16 · 14 · 13 · 11 · 10 · 7
 * Palette: white · black · red(alert) · blue(next) · green(clear) · orange(warn)
 */

import type { DashboardData, CalendarEvent, UrgentMessage, Briefing } from "./types";
import { fmtTime, fmtClock, fmtDateFull, fmtAgo, fmtUntil } from "./types";

const C = {
  white:  "#FFFFFF",
  black:  "#000000",
  red:    "#C41E3A",
  blue:   "#1A3A8A",
  green:  "#1E6B1E",
  orange: "#C85A00",
  muted:  "#444444",
} as const;

const SANS = "'Helvetica Neue', 'Arial', Helvetica, system-ui, sans-serif";

// ── Primitives ────────────────────────────────────────────────────────────────

const HR = ({ weight = 1, color = C.black }: { weight?: number; color?: string }) => (
  <div style={{ height: weight, background: color, flexShrink: 0 }} />
);

const Label = ({
  children,
  color = C.muted,
}: {
  children: React.ReactNode;
  color?: string;
}) => (
  <div style={{
    fontFamily: SANS,
    fontSize: 7,
    fontWeight: 700,
    letterSpacing: "0.28em",
    textTransform: "uppercase",
    color,
    marginBottom: 8,
  }}>
    {children}
  </div>
);

// ── Header ────────────────────────────────────────────────────────────────────

function Header({ now, alertCount }: { now: Date; alertCount: number }) {
  return (
    <div style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-end",
      padding: "14px 20px 10px",
      flexShrink: 0,
    }}>
      <div>
        <div style={{
          fontFamily: SANS,
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          color: C.muted,
          marginBottom: 4,
        }}>
          Daily Monitor
        </div>
        <div style={{
          fontFamily: SANS,
          fontSize: 16,
          fontWeight: 700,
          color: C.black,
          letterSpacing: "0.04em",
          textTransform: "uppercase",
        }}>
          {fmtDateFull(now).toUpperCase()}
        </div>
        {alertCount > 0 && (
          <div style={{
            fontFamily: SANS,
            fontSize: 10,
            fontWeight: 700,
            color: C.red,
            letterSpacing: "0.12em",
            marginTop: 4,
          }}>
            {alertCount} ALERT{alertCount !== 1 ? "S" : ""}
          </div>
        )}
      </div>

      <div style={{
        fontFamily: SANS,
        fontSize: 80,
        fontWeight: 800,
        color: C.black,
        lineHeight: 1,
        letterSpacing: "-0.05em",
      }}>
        {fmtClock(now)}
      </div>
    </div>
  );
}

// ── Hero: next meeting ────────────────────────────────────────────────────────

function NextMeetingHero({ event }: { event: CalendarEvent | null }) {
  const soon = event
    ? new Date(event.startTime).getTime() - Date.now() < 15 * 60000
    : false;

  if (!event) {
    return (
      <div style={{
        padding: "12px 20px",
        background: C.white,
        flexShrink: 0,
      }}>
        <Label>Next meeting</Label>
        <div style={{
          fontFamily: SANS,
          fontSize: 20,
          fontWeight: 400,
          color: C.muted,
          fontStyle: "italic",
        }}>
          Nothing more today
        </div>
      </div>
    );
  }

  return (
    <div style={{
      padding: "12px 20px 14px",
      background: soon ? "#FFF6F6" : C.white,
      borderLeft: `4px solid ${soon ? C.red : C.blue}`,
      flexShrink: 0,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Label color={soon ? C.red : C.blue}>
            {soon ? "Starting soon" : "Next meeting"}
          </Label>
          <div style={{
            fontFamily: SANS,
            fontSize: 30,
            fontWeight: 800,
            color: soon ? C.red : C.black,
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}>
            {event.title}
          </div>
          {event.attendees.length > 0 && (
            <div style={{
              fontFamily: SANS,
              fontSize: 11,
              color: C.muted,
              marginTop: 5,
              letterSpacing: "0.01em",
            }}>
              {event.attendees.slice(0, 4).join("  ·  ")}
              {event.attendees.length > 4 && `  +${event.attendees.length - 4}`}
            </div>
          )}
        </div>

        <div style={{ textAlign: "right", paddingLeft: 16, flexShrink: 0 }}>
          <div style={{
            fontFamily: SANS,
            fontSize: 16,
            fontWeight: 700,
            color: C.muted,
            letterSpacing: "0.02em",
          }}>
            {fmtTime(event.startTime)}
          </div>
          <div style={{
            fontFamily: SANS,
            fontSize: 13,
            color: soon ? C.red : C.blue,
            fontWeight: soon ? 700 : 400,
            marginTop: 3,
          }}>
            {fmtUntil(event.startTime)}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Schedule list ─────────────────────────────────────────────────────────────

function EventRow({ event }: { event: CalendarEvent }) {
  const past = new Date(event.endTime) < new Date();

  return (
    <div style={{
      display: "flex",
      alignItems: "baseline",
      gap: 12,
      padding: "5px 0",
      opacity: past ? 0.38 : 1,
      borderBottom: "1px solid #E8E8E8",
    }}>
      <span style={{
        fontFamily: SANS,
        fontSize: 11,
        fontWeight: 700,
        color: C.muted,
        minWidth: 36,
        letterSpacing: "-0.01em",
        flexShrink: 0,
      }}>
        {event.isAllDay ? "—" : fmtTime(event.startTime)}
      </span>
      <span style={{
        fontFamily: SANS,
        fontSize: 13,
        fontWeight: event.isNext ? 700 : 400,
        color: event.isNext ? C.blue : C.black,
        flex: 1,
        overflow: "hidden",
        whiteSpace: "nowrap",
        textOverflow: "ellipsis",
      }}>
        {event.title}
      </span>
      {past && (
        <span style={{ fontFamily: SANS, fontSize: 9, color: C.muted, flexShrink: 0 }}>✓</span>
      )}
    </div>
  );
}

// ── Alert strip ───────────────────────────────────────────────────────────────

function AlertEntry({ msg }: { msg: UrgentMessage }) {
  const high = msg.urgencyScore >= 4;
  return (
    <div style={{ paddingBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{
          fontFamily: SANS,
          fontSize: 14,
          fontWeight: 700,
          color: high ? C.red : C.orange,
          textTransform: "uppercase",
          letterSpacing: "0.03em",
        }}>
          {msg.sender}
        </span>
        <span style={{
          fontFamily: SANS,
          fontSize: 9,
          color: C.muted,
          letterSpacing: "0.05em",
        }}>
          {fmtAgo(msg.minutesAgo)}
        </span>
      </div>
      <div style={{
        fontFamily: SANS,
        fontSize: 11,
        color: C.black,
        lineHeight: 1.45,
        marginTop: 2,
        fontStyle: "italic",
        display: "-webkit-box",
        WebkitLineClamp: 2,
        WebkitBoxOrient: "vertical",
        overflow: "hidden",
      }}>
        "{msg.text}"
      </div>
    </div>
  );
}

// ── Briefing ──────────────────────────────────────────────────────────────────

function BriefingFooter({ briefing }: { briefing: Briefing }) {
  return (
    <div style={{ padding: "10px 20px 0" }}>
      <div style={{ display: "flex", gap: 28 }}>
        <div style={{ flex: 3 }}>
          <Label color={C.blue}>Context</Label>
          {briefing.bullets.map((b, i) => (
            <div key={i} style={{
              fontFamily: SANS,
              fontSize: 11,
              color: C.black,
              lineHeight: 1.5,
              marginBottom: 3,
              paddingLeft: 10,
              position: "relative",
            }}>
              <span style={{ position: "absolute", left: 0, color: C.blue, fontWeight: 700 }}>·</span>
              {b}
            </div>
          ))}
        </div>
        <div style={{ width: 1, background: "#E0E0E0", flexShrink: 0 }} />
        <div style={{ flex: 2 }}>
          <Label color={C.green}>Raise</Label>
          {briefing.suggestedTopics.map((t, i) => (
            <div key={i} style={{
              fontFamily: SANS,
              fontSize: 11,
              color: C.black,
              lineHeight: 1.5,
              marginBottom: 3,
              paddingLeft: 10,
              position: "relative",
            }}>
              <span style={{ position: "absolute", left: 0, color: C.green, fontWeight: 700 }}>→</span>
              {t}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function ThemeSwiss({ data, now }: { data: DashboardData; now: Date }) {
  const timedEvents = data.events.filter((e) => !e.isAllDay);
  const nextEvent = data.events.find((e) => e.isNext) ?? null;
  const otherEvents = timedEvents.filter((e) => !e.isNext);
  const hasAlerts = data.messages.length > 0;
  const alertCount = data.messages.filter((m) => m.urgencyScore >= 4).length;

  return (
    <div style={{
      background: C.white,
      color: C.black,
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      fontFamily: SANS,
      userSelect: "none",
      boxSizing: "border-box",
    }}>
      <Header now={now} alertCount={alertCount} />
      <HR weight={2} />

      {/* Hero */}
      {!data.loading && <NextMeetingHero event={nextEvent} />}
      <HR weight={2} />

      {/* Body */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* Schedule */}
        <div style={{ flex: 3, padding: "12px 20px", overflow: "hidden" }}>
          <Label>Schedule</Label>
          {data.loading ? (
            <div style={{ fontSize: 11, color: C.muted }}>Loading…</div>
          ) : otherEvents.length === 0 ? (
            <div style={{ fontSize: 11, color: C.muted, fontStyle: "italic" }}>No other meetings</div>
          ) : (
            otherEvents.map((e) => <EventRow key={e.id} event={e} />)
          )}
        </div>

        {/* Vertical rule */}
        <div style={{ width: 1, background: C.black, alignSelf: "stretch", flexShrink: 0 }} />

        {/* Alerts */}
        <div style={{
          flex: 2,
          padding: "12px 16px",
          borderLeft: hasAlerts ? `3px solid ${alertCount > 0 ? C.red : C.orange}` : "none",
          overflow: "hidden",
        }}>
          <Label color={hasAlerts ? (alertCount > 0 ? C.red : C.orange) : C.muted}>
            {hasAlerts ? `${data.messages.length} alert${data.messages.length !== 1 ? "s" : ""}` : "Alerts"}
          </Label>
          {data.loading ? (
            <div style={{ fontSize: 11, color: C.muted }}>Loading…</div>
          ) : data.messages.length === 0 ? (
            <div style={{ fontSize: 11, color: C.green, fontStyle: "italic" }}>Clear</div>
          ) : (
            data.messages.map((m) => <AlertEntry key={m.id} msg={m} />)
          )}
        </div>
      </div>

      {/* Briefing */}
      {data.briefing && (
        <>
          <HR weight={2} />
          <BriefingFooter briefing={data.briefing} />
        </>
      )}

      {/* Footer */}
      <HR />
      <div style={{
        padding: "4px 20px 10px",
        display: "flex",
        justifyContent: "space-between",
        fontFamily: SANS,
        fontSize: 7,
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        color: "#AAAAAA",
      }}>
        <span>Eink Monitor</span>
        <span>Updated {data.lastRefresh.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</span>
      </div>
    </div>
  );
}
