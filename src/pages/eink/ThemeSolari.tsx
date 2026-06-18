/**
 * SOLARI BOARD — Inspired by the Solari di Udine split-flap departure boards.
 *
 * Palette: black background · amber primary · white labels · red alert · green done
 * Font: monospace — every character same width, uppercase throughout.
 * Layout mirrors a real board: fixed-column rows, status badge flush right.
 */

import type { DashboardData, CalendarEvent, UrgentMessage, Briefing } from "./types";
import { fmtTime, fmtClock, fmtDateShort, fmtAgo } from "./types";

// ACeP colour mapping for Solari
const C = {
  bg:      "#0A0A0A",
  bgRow:   "#111111",
  bgAlt:   "#0D0D0D",
  border:  "#2A2A2A",
  amber:   "#FFB627",   // primary text  → ACeP yellow
  amberDim:"#B07E10",   // secondary / past
  white:   "#F5F5F5",   // labels / headers
  red:     "#CC1A1A",   // urgent         → ACeP red
  green:   "#2D7A2D",   // done / clear   → ACeP green
  orange:  "#C85A00",   // soon / warning → ACeP orange
  blue:    "#2255AA",   // next meeting   → ACeP blue
} as const;

const MONO: React.CSSProperties["fontFamily"] = "'Courier New', Courier, monospace";

function pad(s: string, len: number): string {
  return s.length >= len ? s.slice(0, len) : s + " ".repeat(len - s.length);
}

// ── Sub-components ────────────────────────────────────────────────────────────

function BoardHeader({ date, clock }: { date: string; clock: string }) {
  return (
    <div style={{
      background: C.bg,
      borderBottom: `2px solid ${C.amber}`,
      padding: "10px 20px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    }}>
      <div style={{
        fontFamily: MONO,
        fontSize: 11,
        color: C.white,
        letterSpacing: "0.25em",
        textTransform: "uppercase",
      }}>
        ◈ DAILY MONITOR
      </div>
      <div style={{ fontFamily: MONO, fontSize: 11, color: C.amberDim, letterSpacing: "0.15em" }}>
        {date}
      </div>
      <div style={{
        fontFamily: MONO,
        fontSize: 38,
        fontWeight: "bold",
        color: C.amber,
        letterSpacing: "-0.02em",
        lineHeight: 1,
      }}>
        {clock}
      </div>
    </div>
  );
}

function SectionBar({ label, count }: { label: string; count?: number }) {
  return (
    <div style={{
      background: "#161616",
      borderTop: `1px solid ${C.border}`,
      borderBottom: `1px solid ${C.border}`,
      padding: "5px 20px",
      display: "flex",
      alignItems: "center",
      gap: 10,
    }}>
      <span style={{
        fontFamily: MONO,
        fontSize: 9,
        color: C.white,
        letterSpacing: "0.3em",
        textTransform: "uppercase",
      }}>
        {label}
      </span>
      {count !== undefined && count > 0 && (
        <span style={{
          fontFamily: MONO,
          fontSize: 9,
          color: C.amber,
          background: "#2A2000",
          padding: "1px 5px",
          border: `1px solid ${C.amberDim}`,
        }}>
          {count}
        </span>
      )}
      <div style={{ flex: 1, height: 1, background: C.border, marginLeft: 8 }} />
    </div>
  );
}

function StatusBadge({ event }: { event: CalendarEvent }) {
  const past = new Date(event.endTime) < new Date();
  if (past) return <Badge color={C.green} label="DONE" />;
  if (event.isNext) return <Badge color={C.blue} label="NEXT" bright />;
  const soon = (new Date(event.startTime).getTime() - Date.now()) < 30 * 60000;
  if (soon) return <Badge color={C.orange} label="SOON" />;
  return <span style={{ color: C.border, fontFamily: MONO, fontSize: 10 }}>——</span>;
}

function Badge({ color, label, bright }: { color: string; label: string; bright?: boolean }) {
  return (
    <span style={{
      fontFamily: MONO,
      fontSize: 9,
      fontWeight: "bold",
      color: bright ? C.bg : color,
      background: bright ? color : "transparent",
      border: `1px solid ${color}`,
      padding: "1px 5px",
      letterSpacing: "0.1em",
    }}>
      {label}
    </span>
  );
}

function EventRow({ event, alt }: { event: CalendarEvent; alt: boolean }) {
  const past = new Date(event.endTime) < new Date();
  const textColor = past ? C.amberDim : event.isNext ? C.amber : C.amber;

  return (
    <div style={{
      background: alt ? C.bgAlt : C.bgRow,
      borderBottom: `1px solid ${C.border}`,
      padding: "7px 20px",
      display: "flex",
      alignItems: "center",
      gap: 0,
      opacity: past ? 0.5 : 1,
    }}>
      <span style={{
        fontFamily: MONO,
        fontSize: 13,
        color: textColor,
        minWidth: 50,
        letterSpacing: "0.04em",
      }}>
        {event.isAllDay ? "─ ─ " : fmtTime(event.startTime).toUpperCase()}
      </span>
      <span style={{
        fontFamily: MONO,
        fontSize: 13,
        color: textColor,
        flex: 1,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
        overflow: "hidden",
        whiteSpace: "nowrap",
      }}>
        {event.isNext ? "◈ " : "  "}
        {pad(event.title, 40)}
      </span>
      {event.attendees.length > 0 && (
        <span style={{
          fontFamily: MONO,
          fontSize: 10,
          color: C.amberDim,
          marginRight: 16,
          letterSpacing: "0.02em",
        }}>
          {event.attendees.length} ATT
        </span>
      )}
      <StatusBadge event={event} />
    </div>
  );
}

function MessageRow({ msg, alt }: { msg: UrgentMessage; alt: boolean }) {
  const isHigh = msg.urgencyScore >= 4;
  const textColor = isHigh ? C.red : C.amber;

  return (
    <div style={{
      background: alt ? C.bgAlt : C.bgRow,
      borderBottom: `1px solid ${C.border}`,
      padding: "7px 20px",
      display: "flex",
      alignItems: "center",
      gap: 0,
    }}>
      <span style={{
        fontFamily: MONO,
        fontSize: 13,
        color: isHigh ? C.red : C.white,
        minWidth: 130,
        fontWeight: isHigh ? "bold" : "normal",
        textTransform: "uppercase",
        letterSpacing: "0.04em",
        overflow: "hidden",
        whiteSpace: "nowrap",
      }}>
        {isHigh ? "! " : "  "}{pad(msg.sender.toUpperCase(), 14)}
      </span>
      <span style={{
        fontFamily: MONO,
        fontSize: 12,
        color: textColor,
        flex: 1,
        overflow: "hidden",
        whiteSpace: "nowrap",
        letterSpacing: "0.02em",
        fontStyle: "italic",
      }}>
        "{msg.text.length > 55 ? msg.text.slice(0, 55) + "…" : msg.text}"
      </span>
      <span style={{
        fontFamily: MONO,
        fontSize: 10,
        color: C.amberDim,
        minWidth: 55,
        textAlign: "right",
        letterSpacing: "0.04em",
      }}>
        {fmtAgo(msg.minutesAgo).toUpperCase()}
      </span>
    </div>
  );
}

function BriefingSection({ briefing }: { briefing: Briefing }) {
  return (
    <div style={{ padding: "10px 20px 14px" }}>
      <div style={{
        fontFamily: MONO,
        fontSize: 11,
        color: C.blue,
        letterSpacing: "0.12em",
        marginBottom: 8,
        textTransform: "uppercase",
      }}>
        ◈ {briefing.title} · {fmtTime(briefing.startTime).toUpperCase()}
        {briefing.attendees.length > 0 && (
          <span style={{ color: C.amberDim, marginLeft: 12 }}>
            {briefing.attendees.join(" · ").toUpperCase()}
          </span>
        )}
      </div>
      <div style={{ display: "flex", gap: 40 }}>
        <div style={{ flex: 1 }}>
          {briefing.bullets.map((b, i) => (
            <div key={i} style={{
              fontFamily: MONO,
              fontSize: 11,
              color: C.amber,
              marginBottom: 4,
              letterSpacing: "0.02em",
            }}>
              ▸ {b.toUpperCase()}
            </div>
          ))}
        </div>
        <div style={{ flex: 1 }}>
          {briefing.suggestedTopics.map((t, i) => (
            <div key={i} style={{
              fontFamily: MONO,
              fontSize: 11,
              color: C.amberDim,
              marginBottom: 4,
              letterSpacing: "0.02em",
            }}>
              ▹ {t.toUpperCase()}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────

export default function ThemeSolari({
  data,
  now,
}: {
  data: DashboardData;
  now: Date;
}) {
  const timedEvents = data.events.filter((e) => !e.isAllDay);
  const allDayEvents = data.events.filter((e) => e.isAllDay);

  return (
    <div style={{
      background: C.bg,
      color: C.amber,
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      userSelect: "none",
    }}>
      <BoardHeader date={fmtDateShort(now)} clock={fmtClock(now)} />

      {data.errors.length > 0 && (
        <div style={{
          background: "#1A0000",
          borderBottom: `1px solid ${C.red}`,
          padding: "4px 20px",
          fontFamily: MONO,
          fontSize: 10,
          color: C.red,
          letterSpacing: "0.1em",
        }}>
          ⚠ {data.errors.join(" · ").toUpperCase()}
        </div>
      )}

      <SectionBar label="Schedule" count={timedEvents.length} />

      {allDayEvents.map((e, i) => <EventRow key={e.id} event={e} alt={i % 2 === 0} />)}
      {data.loading
        ? <div style={{ padding: "10px 20px", fontFamily: MONO, fontSize: 11, color: C.amberDim }}>LOADING…</div>
        : timedEvents.length === 0
          ? <div style={{ padding: "10px 20px", fontFamily: MONO, fontSize: 11, color: C.green }}>NO MEETINGS SCHEDULED</div>
          : timedEvents.map((e, i) => <EventRow key={e.id} event={e} alt={i % 2 === 0} />)
      }

      <SectionBar
        label="Messages"
        count={data.messages.filter((m) => m.urgencyScore >= 4).length}
      />

      {data.loading
        ? <div style={{ padding: "10px 20px", fontFamily: MONO, fontSize: 11, color: C.amberDim }}>LOADING…</div>
        : data.messages.length === 0
          ? <div style={{ padding: "10px 20px", fontFamily: MONO, fontSize: 11, color: C.green }}>NO URGENT MESSAGES</div>
          : data.messages.map((m, i) => <MessageRow key={m.id} msg={m} alt={i % 2 === 0} />)
      }

      {data.briefing && (
        <>
          <SectionBar label="Briefing" />
          <BriefingSection briefing={data.briefing} />
        </>
      )}

      <div style={{ flex: 1 }} />

      <div style={{
        borderTop: `1px solid ${C.border}`,
        padding: "4px 20px",
        display: "flex",
        justifyContent: "space-between",
        fontFamily: MONO,
        fontSize: 9,
        color: C.border,
        letterSpacing: "0.15em",
      }}>
        <span>EINK.MONITOR</span>
        <span>REFRESHED {data.lastRefresh.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }).toUpperCase()}</span>
      </div>
    </div>
  );
}
