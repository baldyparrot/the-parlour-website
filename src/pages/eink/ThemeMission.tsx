/**
 * MISSION BRIEF — Intelligence operations room aesthetic.
 *
 * Black field, bordered panels, classified-document structure.
 * Each section labelled like a document category: SCHEDULE / COMMS / INTEL.
 * Colour carries meaning: amber=active, red=alert, green=clear, blue=info.
 *
 * Palette: black bg · white text · amber current · red urgent · green ok · blue label
 * Font: monospace labels + sans-serif body (like a technical brief)
 */

import type { DashboardData, CalendarEvent, UrgentMessage, Briefing } from "./types";
import { fmtTime, fmtClock, fmtDateShort, fmtAgo, fmtUntil } from "./types";

const C = {
  bg:      "#000000",
  panel:   "#0C0C0C",
  border:  "#222222",
  white:   "#EFEFEF",
  muted:   "#666666",
  amber:   "#D4A017",   // active / current   → ACeP yellow
  red:     "#CC1A1A",   // alert / urgent      → ACeP red
  green:   "#2D7A2D",   // clear / done        → ACeP green
  blue:    "#1A3A8A",   // informational label → ACeP blue
  orange:  "#C85A00",   // medium priority     → ACeP orange
} as const;

const MONO: React.CSSProperties["fontFamily"] = "'Courier New', Courier, monospace";
const SANS: React.CSSProperties["fontFamily"] =
  "'Helvetica Neue', Arial, system-ui, sans-serif";

// ── Primitives ────────────────────────────────────────────────────────────────

function PanelHeader({
  label,
  count,
  color = C.blue,
}: {
  label: string;
  count?: number;
  color?: string;
}) {
  return (
    <div style={{
      background: color,
      padding: "4px 10px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    }}>
      <span style={{
        fontFamily: MONO,
        fontSize: 9,
        fontWeight: "bold",
        color: C.white,
        letterSpacing: "0.2em",
      }}>
        {label}
      </span>
      {count !== undefined && (
        <span style={{
          fontFamily: MONO,
          fontSize: 9,
          color: count > 0 ? C.amber : C.muted,
          letterSpacing: "0.1em",
        }}>
          [{count}]
        </span>
      )}
    </div>
  );
}

function Panel({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div style={{
      border: `1px solid ${C.border}`,
      background: C.panel,
      overflow: "hidden",
      ...style,
    }}>
      {children}
    </div>
  );
}

// ── Calendar ──────────────────────────────────────────────────────────────────

function EventLine({ event }: { event: CalendarEvent }) {
  const past = new Date(event.endTime) < new Date();
  const isNext = event.isNext;

  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      padding: "6px 10px",
      borderBottom: `1px solid ${C.border}`,
      background: isNext ? "#0A0D12" : "transparent",
      opacity: past ? 0.4 : 1,
    }}>
      {/* Status indicator */}
      <div style={{
        width: 6,
        height: 6,
        borderRadius: "50%",
        background: past ? C.muted : isNext ? C.amber : C.border,
        border: isNext ? `1px solid ${C.amber}` : `1px solid ${C.border}`,
        flexShrink: 0,
        marginRight: 10,
      }} />

      <span style={{
        fontFamily: MONO,
        fontSize: 11,
        color: past ? C.muted : C.muted,
        minWidth: 42,
        flexShrink: 0,
        letterSpacing: "0.02em",
      }}>
        {event.isAllDay ? "——:——" : fmtTime(event.startTime)}
      </span>

      <span style={{
        fontFamily: SANS,
        fontSize: 12,
        fontWeight: isNext ? 700 : 400,
        color: isNext ? C.amber : C.white,
        flex: 1,
        overflow: "hidden",
        whiteSpace: "nowrap",
        textOverflow: "ellipsis",
        marginLeft: 4,
      }}>
        {event.title}
      </span>

      {isNext && (
        <span style={{
          fontFamily: MONO,
          fontSize: 9,
          color: C.amber,
          marginLeft: 8,
          flexShrink: 0,
          letterSpacing: "0.05em",
        }}>
          {fmtUntil(event.startTime).toUpperCase()}
        </span>
      )}
    </div>
  );
}

// ── Messages ──────────────────────────────────────────────────────────────────

function CommLine({ msg }: { msg: UrgentMessage }) {
  const isHigh = msg.urgencyScore >= 4;
  const borderColor = isHigh ? C.red : C.orange;

  return (
    <div style={{
      borderBottom: `1px solid ${C.border}`,
      padding: "7px 10px",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{
            width: 4,
            height: 4,
            background: borderColor,
            flexShrink: 0,
          }} />
          <span style={{
            fontFamily: MONO,
            fontSize: 10,
            fontWeight: "bold",
            color: isHigh ? C.red : C.white,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}>
            {msg.sender}
          </span>
          {isHigh && (
            <span style={{
              fontFamily: MONO,
              fontSize: 8,
              color: C.red,
              border: `1px solid ${C.red}`,
              padding: "0px 3px",
              letterSpacing: "0.1em",
            }}>
              URGENT
            </span>
          )}
        </div>
        <span style={{ fontFamily: MONO, fontSize: 9, color: C.muted }}>
          {fmtAgo(msg.minutesAgo).toUpperCase()}
        </span>
      </div>
      <div style={{
        fontFamily: SANS,
        fontSize: 11,
        color: isHigh ? "#DDCCCC" : "#CCCCCC",
        lineHeight: 1.35,
        fontStyle: "italic",
        paddingLeft: 10,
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

function IntelBrief({ briefing }: { briefing: Briefing }) {
  return (
    <Panel>
      <PanelHeader
        label="Intelligence Brief"
        color={C.amber}
      />
      <div style={{ padding: "10px 12px" }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 10,
          alignItems: "baseline",
        }}>
          <div style={{ fontFamily: SANS, fontSize: 13, fontWeight: 700, color: C.amber }}>
            {briefing.title}
          </div>
          <div style={{ fontFamily: MONO, fontSize: 10, color: C.muted }}>
            {fmtTime(briefing.startTime)}
            {briefing.attendees.length > 0 && (
              <span style={{ color: C.muted }}>
                {" · "}{briefing.attendees.slice(0, 3).join(", ")}
              </span>
            )}
          </div>
        </div>

        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: MONO, fontSize: 8, color: C.blue, letterSpacing: "0.2em", marginBottom: 6 }}>
              CONTEXT
            </div>
            {briefing.bullets.map((b, i) => (
              <div key={i} style={{
                fontFamily: SANS,
                fontSize: 11,
                color: C.white,
                lineHeight: 1.45,
                marginBottom: 5,
                paddingLeft: 14,
                position: "relative",
              }}>
                <span style={{ position: "absolute", left: 0, color: C.amber, fontFamily: MONO }}>▸</span>
                {b}
              </div>
            ))}
          </div>

          <div style={{ width: 1, background: C.border, flexShrink: 0 }} />

          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: MONO, fontSize: 8, color: C.green, letterSpacing: "0.2em", marginBottom: 6 }}>
              RAISE
            </div>
            {briefing.suggestedTopics.map((t, i) => (
              <div key={i} style={{
                fontFamily: SANS,
                fontSize: 11,
                color: "#BBCCBB",
                lineHeight: 1.45,
                marginBottom: 5,
                paddingLeft: 14,
                position: "relative",
              }}>
                <span style={{ position: "absolute", left: 0, color: C.green, fontFamily: MONO }}>→</span>
                {t}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Panel>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────

export default function ThemeMission({
  data,
  now,
}: {
  data: DashboardData;
  now: Date;
}) {
  const timedEvents = data.events.filter((e) => !e.isAllDay);
  const alertCount = data.messages.filter((m) => m.urgencyScore >= 4).length;

  return (
    <div style={{
      background: C.bg,
      color: C.white,
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      userSelect: "none",
      padding: 12,
      gap: 8,
      boxSizing: "border-box",
      fontFamily: SANS,
    }}>
      {/* ── Classification header ─────────────────────── */}
      <div style={{
        textAlign: "center",
        fontFamily: MONO,
        fontSize: 8,
        color: C.muted,
        letterSpacing: "0.3em",
        textTransform: "uppercase",
        borderBottom: `1px solid ${C.border}`,
        paddingBottom: 6,
      }}>
        ◈ ◈ ◈  Daily Monitor  ◈ ◈ ◈
      </div>

      {/* ── Status bar ───────────────────────────────── */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "6px 10px",
        border: `1px solid ${C.border}`,
        background: C.panel,
      }}>
        <div>
          <span style={{ fontFamily: MONO, fontSize: 8, color: C.muted, letterSpacing: "0.2em", marginRight: 8 }}>
            DATE
          </span>
          <span style={{ fontFamily: MONO, fontSize: 11, color: C.white, letterSpacing: "0.05em" }}>
            {fmtDateShort(now)}
          </span>
        </div>
        <div style={{
          fontFamily: MONO,
          fontSize: 42,
          fontWeight: "bold",
          color: C.white,
          letterSpacing: "-0.03em",
          lineHeight: 1,
        }}>
          {fmtClock(now)}
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: MONO, fontSize: 8, color: C.muted, letterSpacing: "0.2em", marginBottom: 2 }}>
            STATUS
          </div>
          <div style={{
            fontFamily: MONO,
            fontSize: 11,
            fontWeight: "bold",
            color: alertCount > 0 ? C.red : C.green,
            letterSpacing: "0.05em",
          }}>
            {alertCount > 0 ? `${alertCount} ALERT${alertCount !== 1 ? "S" : ""}` : "ALL CLEAR"}
          </div>
        </div>
      </div>

      {data.errors.length > 0 && (
        <div style={{
          border: `1px solid ${C.red}`,
          padding: "3px 10px",
          fontFamily: MONO,
          fontSize: 9,
          color: C.red,
          letterSpacing: "0.08em",
        }}>
          ⚠ {data.errors.join(" · ").toUpperCase()}
        </div>
      )}

      {/* ── Main grid ────────────────────────────────── */}
      <div style={{ display: "flex", gap: 8, flex: 1 }}>
        {/* Schedule */}
        <Panel style={{ flex: 1 }}>
          <PanelHeader label="Schedule" count={timedEvents.length} color={C.blue} />
          {data.loading ? (
            <div style={{ padding: 10, fontFamily: MONO, fontSize: 10, color: C.muted }}>
              LOADING…
            </div>
          ) : timedEvents.length === 0 ? (
            <div style={{ padding: 10, fontFamily: MONO, fontSize: 10, color: C.green }}>
              NO MEETINGS
            </div>
          ) : (
            timedEvents.map((e) => <EventLine key={e.id} event={e} />)
          )}
        </Panel>

        {/* Comms */}
        <Panel style={{ flex: 1 }}>
          <PanelHeader
            label="Comms"
            count={data.messages.length}
            color={data.messages.length > 0 ? (alertCount > 0 ? C.red : C.orange) : C.blue}
          />
          {data.loading ? (
            <div style={{ padding: 10, fontFamily: MONO, fontSize: 10, color: C.muted }}>
              LOADING…
            </div>
          ) : data.messages.length === 0 ? (
            <div style={{ padding: 10, fontFamily: MONO, fontSize: 10, color: C.green }}>
              NO ALERTS
            </div>
          ) : (
            data.messages.map((m) => <CommLine key={m.id} msg={m} />)
          )}
        </Panel>
      </div>

      {/* ── Intel brief ──────────────────────────────── */}
      {data.briefing && <IntelBrief briefing={data.briefing} />}

      {/* ── Footer ───────────────────────────────────── */}
      <div style={{
        borderTop: `1px solid ${C.border}`,
        paddingTop: 4,
        display: "flex",
        justifyContent: "space-between",
        fontFamily: MONO,
        fontSize: 8,
        color: C.muted,
        letterSpacing: "0.15em",
      }}>
        <span>EINK.MONITOR</span>
        <span>
          UPDATED {data.lastRefresh.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }).toUpperCase()}
        </span>
      </div>
    </div>
  );
}
