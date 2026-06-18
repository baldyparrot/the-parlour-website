/**
 * SWISS GRID — International Typographic Style.
 *
 * White field, black structure, one accent colour per meaning.
 * No ornamentation: the grid and type hierarchy carry everything.
 *
 * Palette: white bg · black text · red = alert · blue = next · green = clear
 * Font: system sans-serif (Helvetica Neue / Arial)
 */

import type { DashboardData, CalendarEvent, UrgentMessage, Briefing } from "./types";
import { fmtTime, fmtClock, fmtDateFull, fmtAgo, fmtUntil } from "./types";

const C = {
  white:   "#FFFFFF",
  black:   "#000000",
  red:     "#CC1A1A",   // → ACeP red
  blue:    "#1A3A8A",   // → ACeP blue
  green:   "#2A6A2A",   // → ACeP green
  orange:  "#C85A00",   // → ACeP orange
  rule:    "#000000",
  muted:   "#555555",   // will dither to black on display — acceptable
} as const;

const SANS: React.CSSProperties["fontFamily"] =
  "'Helvetica Neue', 'Arial', Helvetica, system-ui, sans-serif";

// ── Primitives ────────────────────────────────────────────────────────────────

function Rule({ thick }: { thick?: boolean }) {
  return <div style={{ height: thick ? 2 : 1, background: C.black, width: "100%" }} />;
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      fontFamily: SANS,
      fontSize: 8,
      fontWeight: 700,
      letterSpacing: "0.22em",
      textTransform: "uppercase",
      color: C.black,
      marginBottom: 10,
    }}>
      {children}
    </div>
  );
}

// ── Calendar column ───────────────────────────────────────────────────────────

function EventEntry({ event }: { event: CalendarEvent }) {
  const past = new Date(event.endTime) < new Date();
  const color = event.isNext ? C.blue : past ? C.muted : C.black;

  return (
    <div style={{
      display: "flex",
      alignItems: "baseline",
      gap: 0,
      padding: "5px 0",
      borderBottom: `1px solid ${past ? "#E0E0E0" : "#D0D0D0"}`,
      opacity: past ? 0.45 : 1,
    }}>
      {/* Left accent bar for next meeting */}
      <div style={{
        width: 3,
        alignSelf: "stretch",
        background: event.isNext ? C.blue : "transparent",
        marginRight: 8,
        flexShrink: 0,
      }} />

      <div style={{
        fontFamily: SANS,
        fontSize: 11,
        fontWeight: 700,
        color: C.muted,
        minWidth: 38,
        letterSpacing: "-0.01em",
        flexShrink: 0,
      }}>
        {event.isAllDay ? "—" : fmtTime(event.startTime)}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontFamily: SANS,
          fontSize: event.isNext ? 14 : 13,
          fontWeight: event.isNext ? 700 : 400,
          color,
          lineHeight: 1.2,
          overflow: "hidden",
          whiteSpace: "nowrap",
          textOverflow: "ellipsis",
        }}>
          {event.title}
        </div>
        {event.attendees.length > 0 && (
          <div style={{
            fontFamily: SANS,
            fontSize: 9,
            color: C.muted,
            marginTop: 1,
            overflow: "hidden",
            whiteSpace: "nowrap",
            textOverflow: "ellipsis",
          }}>
            {event.attendees.slice(0, 3).join(", ")}
            {event.attendees.length > 3 && ` +${event.attendees.length - 3}`}
          </div>
        )}
      </div>

      {event.isNext && (
        <div style={{
          fontFamily: SANS,
          fontSize: 9,
          fontWeight: 700,
          color: C.blue,
          marginLeft: 8,
          flexShrink: 0,
          letterSpacing: "0.05em",
        }}>
          {fmtUntil(event.startTime).toUpperCase()}
        </div>
      )}
    </div>
  );
}

// ── Messages column ───────────────────────────────────────────────────────────

function MessageEntry({ msg }: { msg: UrgentMessage }) {
  const isHigh = msg.urgencyScore >= 4;
  const borderColor = isHigh ? C.red : C.orange;

  return (
    <div style={{
      borderLeft: `3px solid ${borderColor}`,
      paddingLeft: 10,
      marginBottom: 12,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{
          fontFamily: SANS,
          fontSize: 12,
          fontWeight: 700,
          color: isHigh ? C.red : C.black,
          textTransform: "uppercase",
          letterSpacing: "0.03em",
        }}>
          {msg.sender}
        </span>
        <span style={{ fontFamily: SANS, fontSize: 9, color: C.muted }}>
          {fmtAgo(msg.minutesAgo)}
        </span>
      </div>
      <div style={{
        fontFamily: SANS,
        fontSize: 11,
        color: C.black,
        lineHeight: 1.4,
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

function BriefingSection({ briefing }: { briefing: Briefing }) {
  return (
    <div style={{ padding: "12px 0 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
        <div style={{
          fontFamily: SANS,
          fontSize: 14,
          fontWeight: 700,
          color: C.blue,
        }}>
          {briefing.title}
        </div>
        <div style={{ fontFamily: SANS, fontSize: 11, color: C.muted }}>
          {fmtTime(briefing.startTime)}
          {briefing.attendees.length > 0 && ` · ${briefing.attendees.slice(0, 3).join(", ")}`}
        </div>
      </div>

      <div style={{ display: "flex", gap: 24 }}>
        <div style={{ flex: 3 }}>
          <Label>Context</Label>
          {briefing.bullets.map((b, i) => (
            <div key={i} style={{
              fontFamily: SANS,
              fontSize: 11,
              color: C.black,
              lineHeight: 1.5,
              paddingLeft: 12,
              position: "relative",
              marginBottom: 4,
            }}>
              <span style={{ position: "absolute", left: 0, color: C.blue }}>·</span>
              {b}
            </div>
          ))}
        </div>

        <div style={{ width: 1, background: "#D0D0D0", flexShrink: 0 }} />

        <div style={{ flex: 2 }}>
          <Label>Raise</Label>
          {briefing.suggestedTopics.map((t, i) => (
            <div key={i} style={{
              fontFamily: SANS,
              fontSize: 11,
              color: C.black,
              lineHeight: 1.5,
              paddingLeft: 12,
              position: "relative",
              marginBottom: 4,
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

// ── Main export ───────────────────────────────────────────────────────────────

export default function ThemeSwiss({
  data,
  now,
}: {
  data: DashboardData;
  now: Date;
}) {
  const timedEvents = data.events.filter((e) => !e.isAllDay);
  const hasAlerts = data.messages.length > 0;

  return (
    <div style={{
      background: C.white,
      color: C.black,
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      fontFamily: SANS,
      userSelect: "none",
      padding: "16px 20px 0",
      boxSizing: "border-box",
    }}>
      {/* ── Masthead ─────────────────────────────────────── */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-end",
        marginBottom: 10,
      }}>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.2em", color: C.muted, marginBottom: 2 }}>
            DAILY MONITOR
          </div>
          <div style={{ fontSize: 17, fontWeight: 700, color: C.black, letterSpacing: "0.03em" }}>
            {fmtDateFull(now).toUpperCase()}
          </div>
        </div>

        <div style={{ textAlign: "right" }}>
          <div style={{
            fontSize: 52,
            fontWeight: 700,
            color: C.black,
            lineHeight: 1,
            letterSpacing: "-0.04em",
          }}>
            {fmtClock(now)}
          </div>
          {hasAlerts && (
            <div style={{
              fontSize: 10,
              fontWeight: 700,
              color: C.red,
              letterSpacing: "0.1em",
              marginTop: 3,
            }}>
              {data.messages.length} ALERT{data.messages.length !== 1 ? "S" : ""}
            </div>
          )}
        </div>
      </div>

      <Rule thick />

      {data.errors.length > 0 && (
        <div style={{
          background: "#FFF0F0",
          borderBottom: `2px solid ${C.red}`,
          padding: "4px 0",
          fontSize: 10,
          color: C.red,
          letterSpacing: "0.05em",
          marginBottom: 0,
        }}>
          {data.errors.join(" · ")}
        </div>
      )}

      {/* ── Body columns ─────────────────────────────────── */}
      <div style={{
        display: "flex",
        flex: 1,
        gap: 0,
        overflow: "hidden",
        marginTop: 0,
      }}>
        {/* Schedule */}
        <div style={{
          flex: 3,
          paddingTop: 12,
          paddingRight: 20,
          overflow: "hidden",
        }}>
          <Label>Schedule</Label>
          {data.loading ? (
            <div style={{ fontSize: 11, color: C.muted }}>Loading…</div>
          ) : timedEvents.length === 0 ? (
            <div style={{ fontSize: 12, color: C.green, fontStyle: "italic" }}>Free day</div>
          ) : (
            timedEvents.map((e) => <EventEntry key={e.id} event={e} />)
          )}
        </div>

        {/* Divider */}
        <div style={{ width: 1, background: C.black, alignSelf: "stretch" }} />

        {/* Messages */}
        <div style={{
          flex: 2,
          paddingTop: 12,
          paddingLeft: 20,
          overflow: "hidden",
        }}>
          <Label>
            Alerts
            {hasAlerts && (
              <span style={{
                marginLeft: 6,
                background: C.red,
                color: C.white,
                padding: "0px 4px",
                fontSize: 8,
                fontWeight: 700,
              }}>
                {data.messages.length}
              </span>
            )}
          </Label>
          {data.loading ? (
            <div style={{ fontSize: 11, color: C.muted }}>Loading…</div>
          ) : data.messages.length === 0 ? (
            <div style={{ fontSize: 12, color: C.green, fontStyle: "italic" }}>Clear</div>
          ) : (
            data.messages.map((m) => <MessageEntry key={m.id} msg={m} />)
          )}
        </div>
      </div>

      {/* ── Briefing ─────────────────────────────────────── */}
      {data.briefing && (
        <div style={{ marginTop: "auto" }}>
          <Rule thick />
          <div style={{ paddingBottom: 16 }}>
            <BriefingSection briefing={data.briefing} />
          </div>
        </div>
      )}

      {/* ── Footer ───────────────────────────────────────── */}
      <Rule />
      <div style={{
        padding: "4px 0 10px",
        display: "flex",
        justifyContent: "space-between",
        fontSize: 8,
        color: C.muted,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
      }}>
        <span>Eink.Monitor</span>
        <span>
          Updated {data.lastRefresh.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>
    </div>
  );
}
