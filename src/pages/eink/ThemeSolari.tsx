/**
 * SOLARI BOARD
 *
 * Solari di Udine split-flap departure board. Black field, amber monospace.
 * The next departure is featured prominently — a wider row with bigger type.
 * Everything else is the board: fixed columns, uppercase, status badges right.
 *
 * Typographic scale (px): 56 · 22 · 14 · 12 · 10 · 8
 * Palette: black bg · amber primary · white labels · red alert · green done · blue next
 */

import type { DashboardData, CalendarEvent, UrgentMessage, Briefing } from "./types";
import { fmtTime, fmtClock, fmtDateShort, fmtAgo, fmtUntil } from "./types";

const C = {
  bg:       "#080808",
  bgRow:    "#0E0E0E",
  bgAlt:    "#0B0B0B",
  bgFeat:   "#0D1015",   // featured departure background
  border:   "#1E1E1E",
  amber:    "#F5A800",   // primary text        → ACeP yellow
  amberDim: "#8A5E00",   // secondary / past
  white:    "#F0F0F0",   // labels
  red:      "#CC1A1A",   // urgent              → ACeP red
  green:    "#267A26",   // done / clear        → ACeP green
  blue:     "#2255AA",   // next meeting        → ACeP blue
  orange:   "#C85A00",   // medium priority     → ACeP orange
} as const;

const MONO = "'Courier New', Courier, monospace";

// ── Primitives ────────────────────────────────────────────────────────────────

const SectionBar = ({ label }: { label: string }) => (
  <div style={{
    background: "#111111",
    borderTop: `1px solid ${C.border}`,
    borderBottom: `1px solid ${C.border}`,
    padding: "4px 18px",
    display: "flex",
    alignItems: "center",
    gap: 10,
  }}>
    <span style={{
      fontFamily: MONO,
      fontSize: 8,
      color: "#888888",
      letterSpacing: "0.28em",
      textTransform: "uppercase",
    }}>
      {label}
    </span>
    <div style={{ flex: 1, height: 1, background: C.border }} />
  </div>
);

const Badge = ({
  label,
  fg,
  bg,
}: {
  label: string;
  fg: string;
  bg?: string;
}) => (
  <span style={{
    fontFamily: MONO,
    fontSize: 8,
    fontWeight: "bold",
    color: bg ? C.bg : fg,
    background: bg ?? "transparent",
    border: `1px solid ${fg}`,
    padding: "1px 5px",
    letterSpacing: "0.1em",
    flexShrink: 0,
  }}>
    {label}
  </span>
);

// ── Header ────────────────────────────────────────────────────────────────────

function BoardHeader({ date, clock }: { date: string; clock: string }) {
  return (
    <div style={{
      background: C.bg,
      borderBottom: `2px solid ${C.amber}`,
      padding: "10px 18px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    }}>
      <div>
        <div style={{
          fontFamily: MONO,
          fontSize: 8,
          color: "#555555",
          letterSpacing: "0.3em",
          textTransform: "uppercase",
          marginBottom: 3,
        }}>
          ◈  Daily Monitor
        </div>
        <div style={{
          fontFamily: MONO,
          fontSize: 10,
          color: C.amberDim,
          letterSpacing: "0.12em",
        }}>
          {date}
        </div>
      </div>

      <div style={{
        fontFamily: MONO,
        fontSize: 56,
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

// ── Featured departure (next meeting hero) ────────────────────────────────────

function FeaturedDeparture({ event }: { event: CalendarEvent | null }) {
  if (!event) {
    return (
      <div style={{
        background: C.bgRow,
        borderBottom: `1px solid ${C.border}`,
        padding: "14px 18px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}>
        <div style={{
          fontFamily: MONO,
          fontSize: 14,
          color: C.amberDim,
          letterSpacing: "0.06em",
          fontStyle: "italic",
        }}>
          NO FURTHER DEPARTURES
        </div>
        <Badge label="END OF DAY" fg={C.green} />
      </div>
    );
  }

  const soon = new Date(event.startTime).getTime() - Date.now() < 15 * 60000;

  return (
    <div style={{
      background: C.bgFeat,
      borderBottom: `2px solid ${soon ? C.red : C.blue}`,
      borderLeft: `4px solid ${soon ? C.red : C.blue}`,
      padding: "13px 18px",
      display: "flex",
      alignItems: "center",
      gap: 0,
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontFamily: MONO,
          fontSize: 8,
          color: soon ? C.red : C.blue,
          letterSpacing: "0.28em",
          marginBottom: 6,
        }}>
          {soon ? "◈ BOARDING NOW" : "◈ NEXT DEPARTURE"}
        </div>
        <div style={{
          fontFamily: MONO,
          fontSize: 22,
          fontWeight: "bold",
          color: soon ? C.red : C.amber,
          textTransform: "uppercase",
          letterSpacing: "0.04em",
          overflow: "hidden",
          whiteSpace: "nowrap",
          textOverflow: "ellipsis",
        }}>
          {event.title}
        </div>
        {event.attendees.length > 0 && (
          <div style={{
            fontFamily: MONO,
            fontSize: 10,
            color: C.amberDim,
            marginTop: 4,
            letterSpacing: "0.06em",
          }}>
            {event.attendees.slice(0, 4).join("  ·  ").toUpperCase()}
            {event.attendees.length > 4 && `  +${event.attendees.length - 4}`}
          </div>
        )}
      </div>

      <div style={{ textAlign: "right", paddingLeft: 20, flexShrink: 0 }}>
        <div style={{
          fontFamily: MONO,
          fontSize: 14,
          color: C.amberDim,
          letterSpacing: "0.04em",
        }}>
          {fmtTime(event.startTime).toUpperCase()}
        </div>
        <div style={{
          fontFamily: MONO,
          fontSize: 12,
          color: soon ? C.red : C.blue,
          marginTop: 3,
          letterSpacing: "0.06em",
          fontWeight: soon ? "bold" : "normal",
        }}>
          {fmtUntil(event.startTime).toUpperCase()}
        </div>
      </div>
    </div>
  );
}

// ── Departure board rows ──────────────────────────────────────────────────────

function BoardRow({ event, alt }: { event: CalendarEvent; alt: boolean }) {
  const past = new Date(event.endTime) < new Date();
  const color = past ? C.amberDim : C.amber;

  const badge = past
    ? <Badge label="DONE" fg={C.green} />
    : event.isNext
    ? <Badge label="NEXT" fg={C.blue} bg={C.blue} />
    : null;

  return (
    <div style={{
      background: alt ? C.bgAlt : C.bgRow,
      borderBottom: `1px solid ${C.border}`,
      padding: "6px 18px",
      display: "flex",
      alignItems: "center",
      opacity: past ? 0.45 : 1,
    }}>
      <span style={{
        fontFamily: MONO,
        fontSize: 12,
        color: C.amberDim,
        minWidth: 46,
        letterSpacing: "0.04em",
        flexShrink: 0,
      }}>
        {event.isAllDay ? "— —" : fmtTime(event.startTime).toUpperCase()}
      </span>
      <span style={{
        fontFamily: MONO,
        fontSize: 12,
        color,
        flex: 1,
        textTransform: "uppercase",
        letterSpacing: "0.04em",
        overflow: "hidden",
        whiteSpace: "nowrap",
        textOverflow: "ellipsis",
        paddingLeft: 4,
      }}>
        {event.title}
      </span>
      {badge && <span style={{ marginLeft: 8 }}>{badge}</span>}
    </div>
  );
}

// ── Message rows ──────────────────────────────────────────────────────────────

function MessageRow({ msg, alt }: { msg: UrgentMessage; alt: boolean }) {
  const high = msg.urgencyScore >= 4;
  return (
    <div style={{
      background: alt ? C.bgAlt : C.bgRow,
      borderBottom: `1px solid ${C.border}`,
      padding: "6px 18px",
      display: "flex",
      alignItems: "center",
    }}>
      <span style={{
        fontFamily: MONO,
        fontSize: 12,
        color: high ? C.red : C.white,
        fontWeight: high ? "bold" : "normal",
        minWidth: 130,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
        flexShrink: 0,
        overflow: "hidden",
        whiteSpace: "nowrap",
      }}>
        {high ? "! " : "  "}{msg.sender.toUpperCase()}
      </span>
      <span style={{
        fontFamily: MONO,
        fontSize: 11,
        color: high ? "#DDAAAA" : C.amber,
        flex: 1,
        fontStyle: "italic",
        letterSpacing: "0.02em",
        overflow: "hidden",
        whiteSpace: "nowrap",
        textOverflow: "ellipsis",
      }}>
        "{msg.text}"
      </span>
      <span style={{
        fontFamily: MONO,
        fontSize: 9,
        color: C.amberDim,
        marginLeft: 10,
        flexShrink: 0,
        letterSpacing: "0.08em",
      }}>
        {fmtAgo(msg.minutesAgo).toUpperCase()}
      </span>
    </div>
  );
}

// ── Briefing ──────────────────────────────────────────────────────────────────

function BriefingSection({ briefing }: { briefing: Briefing }) {
  return (
    <div style={{ padding: "10px 18px 12px" }}>
      <div style={{
        fontFamily: MONO,
        fontSize: 10,
        color: C.blue,
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        marginBottom: 7,
      }}>
        ◈ {briefing.title} · {fmtTime(briefing.startTime).toUpperCase()}
        {briefing.attendees.length > 0 && (
          <span style={{ color: C.amberDim }}>
            {" · "}{briefing.attendees.slice(0, 3).join(" / ").toUpperCase()}
          </span>
        )}
      </div>
      <div style={{ display: "flex", gap: 32 }}>
        <div style={{ flex: 1 }}>
          {briefing.bullets.map((b, i) => (
            <div key={i} style={{
              fontFamily: MONO,
              fontSize: 10,
              color: C.amber,
              letterSpacing: "0.02em",
              marginBottom: 4,
              textTransform: "uppercase",
            }}>
              ▸ {b}
            </div>
          ))}
        </div>
        <div style={{ flex: 1 }}>
          {briefing.suggestedTopics.map((t, i) => (
            <div key={i} style={{
              fontFamily: MONO,
              fontSize: 10,
              color: C.amberDim,
              letterSpacing: "0.02em",
              marginBottom: 4,
              textTransform: "uppercase",
            }}>
              ▹ {t}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function ThemeSolari({ data, now }: { data: DashboardData; now: Date }) {
  const timedEvents = data.events.filter((e) => !e.isAllDay);
  const nextEvent = data.events.find((e) => e.isNext) ?? null;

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

      {!data.loading && <FeaturedDeparture event={nextEvent} />}

      <SectionBar label="Schedule" />
      {data.loading
        ? <div style={{ padding: "10px 18px", fontFamily: MONO, fontSize: 11, color: C.amberDim }}>LOADING…</div>
        : timedEvents.length === 0
        ? <div style={{ padding: "10px 18px", fontFamily: MONO, fontSize: 11, color: C.green }}>NO MEETINGS</div>
        : timedEvents.map((e, i) => <BoardRow key={e.id} event={e} alt={i % 2 === 0} />)
      }

      <SectionBar label="Messages" />
      {data.loading
        ? <div style={{ padding: "10px 18px", fontFamily: MONO, fontSize: 11, color: C.amberDim }}>LOADING…</div>
        : data.messages.length === 0
        ? <div style={{ padding: "10px 18px", fontFamily: MONO, fontSize: 11, color: C.green }}>NO URGENT MESSAGES</div>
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
        padding: "4px 18px",
        display: "flex",
        justifyContent: "space-between",
        fontFamily: MONO,
        fontSize: 8,
        color: "#333333",
        letterSpacing: "0.18em",
      }}>
        <span>EINK.MONITOR</span>
        <span>REFRESHED {data.lastRefresh.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }).toUpperCase()}</span>
      </div>
    </div>
  );
}
