/**
 * MISSION BRIEF
 *
 * Intelligence operations room. Each piece of data has a rank.
 * The "next mission" is the command — large, amber, always prominent.
 * Panels are bordered like classified document sections.
 * Status is read at a glance: green = clear, red = act now.
 *
 * Typographic scale (px): 64 · 22 · 16 · 13 · 11 · 10 · 8
 * Palette: black bg · white body · amber=active · red=alert · green=ok · blue=info
 */

import type { DashboardData, CalendarEvent, UrgentMessage, Briefing } from "./types";
import { fmtTime, fmtClock, fmtDateShort, fmtAgo, fmtUntil } from "./types";

const C = {
  bg:      "#000000",
  panel:   "#080808",
  border:  "#1C1C1C",
  white:   "#E8E8E8",
  muted:   "#5A5A5A",
  amber:   "#D4A017",   // active / next    → ACeP yellow
  red:     "#CC1A1A",   // alert / urgent   → ACeP red
  green:   "#267A26",   // clear / done     → ACeP green
  blue:    "#1A3A8A",   // info / labels    → ACeP blue
  orange:  "#C85A00",   // medium warn      → ACeP orange
} as const;

const MONO = "'Courier New', Courier, monospace";
const SANS = "'Helvetica Neue', Arial, system-ui, sans-serif";

// ── Primitives ────────────────────────────────────────────────────────────────

function PanelBox({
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
      ...style,
    }}>
      {children}
    </div>
  );
}

function PanelHead({
  label,
  accent = C.blue,
  right,
}: {
  label: string;
  accent?: string;
  right?: React.ReactNode;
}) {
  return (
    <div style={{
      background: accent,
      padding: "3px 10px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    }}>
      <span style={{
        fontFamily: MONO,
        fontSize: 8,
        fontWeight: "bold",
        color: "#FFFFFF",
        letterSpacing: "0.22em",
      }}>
        {label}
      </span>
      {right && (
        <span style={{ fontFamily: MONO, fontSize: 8, color: "rgba(255,255,255,0.7)", letterSpacing: "0.1em" }}>
          {right}
        </span>
      )}
    </div>
  );
}

// ── Status bar ────────────────────────────────────────────────────────────────

function StatusBar({
  now,
  alertCount,
}: {
  now: Date;
  alertCount: number;
}) {
  return (
    <div style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "8px 12px",
      border: `1px solid ${C.border}`,
      background: C.panel,
      flexShrink: 0,
    }}>
      <div>
        <div style={{
          fontFamily: MONO,
          fontSize: 8,
          color: C.muted,
          letterSpacing: "0.25em",
          marginBottom: 3,
        }}>
          DATE
        </div>
        <div style={{
          fontFamily: MONO,
          fontSize: 11,
          color: C.white,
          letterSpacing: "0.06em",
        }}>
          {fmtDateShort(now)}
        </div>
      </div>

      <div style={{
        fontFamily: MONO,
        fontSize: 64,
        fontWeight: "bold",
        color: C.white,
        lineHeight: 1,
        letterSpacing: "-0.04em",
      }}>
        {fmtClock(now)}
      </div>

      <div style={{ textAlign: "right" }}>
        <div style={{
          fontFamily: MONO,
          fontSize: 8,
          color: C.muted,
          letterSpacing: "0.25em",
          marginBottom: 3,
        }}>
          STATUS
        </div>
        <div style={{
          fontFamily: MONO,
          fontSize: 13,
          fontWeight: "bold",
          color: alertCount > 0 ? C.red : C.green,
          letterSpacing: "0.06em",
        }}>
          {alertCount > 0
            ? `${alertCount} ALERT${alertCount !== 1 ? "S" : ""}`
            : "ALL CLEAR"}
        </div>
      </div>
    </div>
  );
}

// ── Next mission hero ─────────────────────────────────────────────────────────

function NextMission({ event }: { event: CalendarEvent | null }) {
  if (!event) {
    return (
      <PanelBox>
        <PanelHead label="Next Mission" accent={C.muted} />
        <div style={{ padding: "12px 12px" }}>
          <div style={{
            fontFamily: SANS,
            fontSize: 16,
            color: C.muted,
            fontStyle: "italic",
          }}>
            No further missions today
          </div>
        </div>
      </PanelBox>
    );
  }

  const soon = new Date(event.startTime).getTime() - Date.now() < 15 * 60000;
  const accent = soon ? C.red : C.amber;

  return (
    <PanelBox style={{ borderColor: accent, borderWidth: 1 }}>
      <PanelHead
        label="Next Mission"
        accent={accent}
        right={fmtUntil(event.startTime).toUpperCase()}
      />
      <div style={{ padding: "11px 12px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontFamily: SANS,
              fontSize: 22,
              fontWeight: 800,
              color: accent,
              lineHeight: 1.05,
              letterSpacing: "-0.01em",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}>
              {event.title}
            </div>
            {event.attendees.length > 0 && (
              <div style={{
                fontFamily: MONO,
                fontSize: 10,
                color: C.muted,
                marginTop: 5,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}>
                {event.attendees.slice(0, 4).join("  ·  ")}
                {event.attendees.length > 4 && `  +${event.attendees.length - 4}`}
              </div>
            )}
          </div>
          <div style={{ textAlign: "right", paddingLeft: 16, flexShrink: 0 }}>
            <div style={{
              fontFamily: MONO,
              fontSize: 16,
              fontWeight: "bold",
              color: C.white,
              letterSpacing: "0.02em",
            }}>
              {fmtTime(event.startTime)}
            </div>
            {event.location && (
              <div style={{ fontFamily: MONO, fontSize: 9, color: C.muted, marginTop: 3 }}>
                {event.location}
              </div>
            )}
          </div>
        </div>
      </div>
    </PanelBox>
  );
}

// ── Schedule ──────────────────────────────────────────────────────────────────

function SchedulePanel({ events, loading }: { events: CalendarEvent[]; loading: boolean }) {
  return (
    <PanelBox style={{ flex: 1, overflow: "hidden" }}>
      <PanelHead label="Schedule" accent={C.blue} right={`[${events.length}]`} />
      {loading ? (
        <div style={{ padding: 10, fontFamily: MONO, fontSize: 10, color: C.muted }}>LOADING…</div>
      ) : events.length === 0 ? (
        <div style={{ padding: 10, fontFamily: MONO, fontSize: 10, color: C.green }}>NO MEETINGS</div>
      ) : (
        events.map((e) => {
          const past = new Date(e.endTime) < new Date();
          return (
            <div key={e.id} style={{
              display: "flex",
              alignItems: "center",
              padding: "5px 10px",
              borderBottom: `1px solid ${C.border}`,
              opacity: past ? 0.38 : 1,
            }}>
              <div style={{
                width: 5,
                height: 5,
                borderRadius: "50%",
                background: past ? C.muted : e.isNext ? C.amber : C.border,
                border: e.isNext ? `1px solid ${C.amber}` : `1px solid ${C.muted}`,
                flexShrink: 0,
                marginRight: 9,
              }} />
              <span style={{
                fontFamily: MONO,
                fontSize: 10,
                color: C.muted,
                minWidth: 40,
                letterSpacing: "0.02em",
                flexShrink: 0,
              }}>
                {e.isAllDay ? "——" : fmtTime(e.startTime)}
              </span>
              <span style={{
                fontFamily: SANS,
                fontSize: 12,
                fontWeight: e.isNext ? 700 : 400,
                color: e.isNext ? C.amber : C.white,
                flex: 1,
                overflow: "hidden",
                whiteSpace: "nowrap",
                textOverflow: "ellipsis",
                marginLeft: 6,
              }}>
                {e.title}
              </span>
            </div>
          );
        })
      )}
    </PanelBox>
  );
}

// ── Comms ─────────────────────────────────────────────────────────────────────

function CommsPanel({ messages, loading }: { messages: UrgentMessage[]; loading: boolean }) {
  const alertCount = messages.filter((m) => m.urgencyScore >= 4).length;
  const accent = alertCount > 0 ? C.red : messages.length > 0 ? C.orange : C.blue;

  return (
    <PanelBox style={{ flex: 1, overflow: "hidden" }}>
      <PanelHead
        label="Comms"
        accent={accent}
        right={`[${messages.length}]`}
      />
      {loading ? (
        <div style={{ padding: 10, fontFamily: MONO, fontSize: 10, color: C.muted }}>LOADING…</div>
      ) : messages.length === 0 ? (
        <div style={{ padding: 10, fontFamily: MONO, fontSize: 10, color: C.green }}>NO ALERTS</div>
      ) : (
        messages.map((m) => {
          const high = m.urgencyScore >= 4;
          return (
            <div key={m.id} style={{
              padding: "7px 10px",
              borderBottom: `1px solid ${C.border}`,
            }}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 3,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <div style={{
                    width: 4,
                    height: 4,
                    background: high ? C.red : C.orange,
                    flexShrink: 0,
                  }} />
                  <span style={{
                    fontFamily: MONO,
                    fontSize: 11,
                    fontWeight: "bold",
                    color: high ? C.red : C.white,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                  }}>
                    {m.sender}
                  </span>
                  {high && (
                    <span style={{
                      fontFamily: MONO,
                      fontSize: 7,
                      color: C.red,
                      border: `1px solid ${C.red}`,
                      padding: "0 3px",
                      letterSpacing: "0.1em",
                    }}>
                      URGENT
                    </span>
                  )}
                </div>
                <span style={{ fontFamily: MONO, fontSize: 9, color: C.muted, letterSpacing: "0.06em" }}>
                  {fmtAgo(m.minutesAgo).toUpperCase()}
                </span>
              </div>
              <div style={{
                fontFamily: SANS,
                fontSize: 11,
                color: high ? "#DDBBBB" : "#BBBBBB",
                lineHeight: 1.38,
                fontStyle: "italic",
                paddingLeft: 9,
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}>
                "{m.text}"
              </div>
            </div>
          );
        })
      )}
    </PanelBox>
  );
}

// ── Intel brief ───────────────────────────────────────────────────────────────

function IntelPanel({ briefing }: { briefing: Briefing }) {
  return (
    <PanelBox style={{ borderColor: C.amber }}>
      <PanelHead
        label="Intelligence Brief"
        accent={C.amber}
        right={`${fmtTime(briefing.startTime).toUpperCase()}`}
      />
      <div style={{ padding: "8px 12px", display: "flex", gap: 16 }}>
        <div style={{ flex: 3 }}>
          <div style={{
            fontFamily: MONO,
            fontSize: 8,
            color: C.blue,
            letterSpacing: "0.22em",
            marginBottom: 6,
          }}>
            CONTEXT
          </div>
          {briefing.bullets.map((b, i) => (
            <div key={i} style={{
              fontFamily: SANS,
              fontSize: 11,
              color: C.white,
              lineHeight: 1.45,
              marginBottom: 4,
              paddingLeft: 12,
              position: "relative",
            }}>
              <span style={{ position: "absolute", left: 0, color: C.amber, fontFamily: MONO }}>▸</span>
              {b}
            </div>
          ))}
        </div>

        <div style={{ width: 1, background: C.border, flexShrink: 0 }} />

        <div style={{ flex: 2 }}>
          <div style={{
            fontFamily: MONO,
            fontSize: 8,
            color: C.green,
            letterSpacing: "0.22em",
            marginBottom: 6,
          }}>
            RAISE
          </div>
          {briefing.suggestedTopics.map((t, i) => (
            <div key={i} style={{
              fontFamily: SANS,
              fontSize: 11,
              color: "#AACCAA",
              lineHeight: 1.45,
              marginBottom: 4,
              paddingLeft: 12,
              position: "relative",
            }}>
              <span style={{ position: "absolute", left: 0, color: C.green, fontFamily: MONO }}>→</span>
              {t}
            </div>
          ))}
        </div>
      </div>
    </PanelBox>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function ThemeMission({ data, now }: { data: DashboardData; now: Date }) {
  const timedEvents = data.events.filter((e) => !e.isAllDay);
  const nextEvent = data.events.find((e) => e.isNext) ?? null;
  const alertCount = data.messages.filter((m) => m.urgencyScore >= 4).length;

  return (
    <div style={{
      background: C.bg,
      color: C.white,
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      userSelect: "none",
      padding: 10,
      gap: 7,
      boxSizing: "border-box",
      fontFamily: SANS,
    }}>
      {/* Ident */}
      <div style={{
        textAlign: "center",
        fontFamily: MONO,
        fontSize: 7,
        color: "#2A2A2A",
        letterSpacing: "0.35em",
        textTransform: "uppercase",
      }}>
        ◈ ◈ ◈  Daily Monitor  ◈ ◈ ◈
      </div>

      <StatusBar now={now} alertCount={alertCount} />

      {data.errors.length > 0 && (
        <div style={{
          border: `1px solid ${C.red}`,
          padding: "3px 10px",
          fontFamily: MONO,
          fontSize: 9,
          color: C.red,
          letterSpacing: "0.08em",
        }}>
          ⚠ {data.errors.join("  ·  ").toUpperCase()}
        </div>
      )}

      {!data.loading && <NextMission event={nextEvent} />}

      <div style={{ display: "flex", gap: 7, flex: 1 }}>
        <SchedulePanel events={timedEvents} loading={data.loading} />
        <CommsPanel messages={data.messages} loading={data.loading} />
      </div>

      {data.briefing && <IntelPanel briefing={data.briefing} />}

      <div style={{
        borderTop: `1px solid ${C.border}`,
        paddingTop: 4,
        display: "flex",
        justifyContent: "space-between",
        fontFamily: MONO,
        fontSize: 7,
        color: "#222222",
        letterSpacing: "0.18em",
        flexShrink: 0,
      }}>
        <span>EINK.MONITOR</span>
        <span>
          UPDATED {data.lastRefresh.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }).toUpperCase()}
        </span>
      </div>
    </div>
  );
}
