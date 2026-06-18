import { useEffect, useState, useCallback } from "react";

const API_BASE = import.meta.env.VITE_EINK_API_URL ?? "http://localhost:3001";
const REFRESH_INTERVAL_MS = 60_000;

// ACeP 7-color e-ink palette
// Black, white, red, green, blue, yellow, orange
// We use CSS custom props so the palette is easy to swap if the display differs
const PALETTE = {
  black: "#000000",
  white: "#FFFFFF",
  red: "#C41E3A",
  green: "#2D6A2D",
  blue: "#1A3A7A",
  yellow: "#D4A017",
  orange: "#C85A00",
} as const;

// ─── Types ────────────────────────────────────────────────────────────────────

interface UrgentMessage {
  id: string;
  sender: string;
  handle: string;
  text: string;
  receivedAt: string;
  minutesAgo: number;
  urgencyScore: number;
  urgencyReasons: string[];
}

interface CalendarEvent {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  isAllDay: boolean;
  attendees: string[];
  location: string;
  meetUrl: string | null;
  status: string;
  isNext: boolean;
}

interface Briefing {
  eventId: string;
  title: string;
  startTime: string;
  attendees: string[];
  bullets: string[];
  suggestedTopics: string[];
}

interface DashboardData {
  messages: UrgentMessage[];
  events: CalendarEvent[];
  briefing: Briefing | null;
  lastRefresh: Date;
  errors: string[];
  loading: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateHeader(d: Date): string {
  return d
    .toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
    })
    .toUpperCase();
}

function formatClock(d: Date): string {
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

function urgencyColor(score: number): string {
  if (score >= 4) return PALETTE.red;
  if (score >= 2) return PALETTE.orange;
  return PALETTE.yellow;
}

function eventColor(event: CalendarEvent): string {
  if (event.isNext) return PALETTE.blue;
  if (event.isAllDay) return PALETTE.green;
  return PALETTE.black;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: "0.12em",
        color: PALETTE.white,
        background: PALETTE.black,
        padding: "3px 8px",
        display: "inline-block",
        marginBottom: 8,
      }}
    >
      {children}
    </div>
  );
}

function MessageCard({ msg }: { msg: UrgentMessage }) {
  const borderColor = urgencyColor(msg.urgencyScore);
  return (
    <div
      style={{
        borderLeft: `4px solid ${borderColor}`,
        paddingLeft: 10,
        marginBottom: 12,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
        }}
      >
        <span style={{ fontWeight: 700, fontSize: 14, color: PALETTE.black }}>
          {msg.sender}
        </span>
        <span style={{ fontSize: 11, color: PALETTE.black, opacity: 0.6 }}>
          {msg.minutesAgo < 2
            ? "just now"
            : msg.minutesAgo < 60
            ? `${msg.minutesAgo}m ago`
            : `${Math.floor(msg.minutesAgo / 60)}h ago`}
        </span>
      </div>
      <div
        style={{
          fontSize: 13,
          color: PALETTE.black,
          marginTop: 3,
          lineHeight: 1.35,
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        "{msg.text}"
      </div>
      {msg.urgencyScore >= 4 && (
        <div
          style={{
            marginTop: 3,
            fontSize: 10,
            fontWeight: 700,
            color: PALETTE.red,
            letterSpacing: "0.05em",
          }}
        >
          HIGH URGENCY
        </div>
      )}
    </div>
  );
}

function EventRow({ event }: { event: CalendarEvent }) {
  const color = eventColor(event);
  const isPast = new Date(event.endTime) < new Date();

  return (
    <div
      style={{
        display: "flex",
        gap: 10,
        marginBottom: 8,
        opacity: isPast ? 0.4 : 1,
      }}
    >
      <div
        style={{
          minWidth: 44,
          fontSize: 12,
          fontWeight: 700,
          color: event.isNext ? PALETTE.white : PALETTE.black,
          background: event.isNext ? PALETTE.blue : "transparent",
          padding: event.isNext ? "1px 4px" : 0,
          alignSelf: "flex-start",
          letterSpacing: "-0.02em",
        }}
      >
        {event.isAllDay ? "ALL" : formatTime(event.startTime)}
      </div>
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: event.isNext ? 700 : 500,
            color,
            lineHeight: 1.2,
          }}
        >
          {event.title}
        </div>
        {event.attendees.length > 0 && (
          <div style={{ fontSize: 11, color: PALETTE.black, opacity: 0.65, marginTop: 2 }}>
            {event.attendees.slice(0, 3).join(", ")}
            {event.attendees.length > 3 && ` +${event.attendees.length - 3}`}
          </div>
        )}
      </div>
    </div>
  );
}

function BriefingPanel({ briefing }: { briefing: Briefing }) {
  return (
    <div>
      <div
        style={{
          background: PALETTE.blue,
          color: PALETTE.white,
          padding: "6px 12px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
        }}
      >
        <span style={{ fontWeight: 700, fontSize: 14 }}>{briefing.title}</span>
        <span style={{ fontSize: 12 }}>{formatTime(briefing.startTime)}</span>
      </div>

      <div style={{ display: "flex", gap: 16, padding: "10px 12px" }}>
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: PALETTE.blue,
              marginBottom: 6,
            }}
          >
            CONTEXT
          </div>
          {briefing.bullets.map((b, i) => (
            <div
              key={i}
              style={{
                fontSize: 12,
                color: PALETTE.black,
                marginBottom: 5,
                paddingLeft: 12,
                position: "relative",
                lineHeight: 1.35,
              }}
            >
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  color: PALETTE.blue,
                  fontWeight: 700,
                }}
              >
                •
              </span>
              {b}
            </div>
          ))}
        </div>

        <div
          style={{
            width: 1,
            background: PALETTE.black,
            opacity: 0.15,
            flexShrink: 0,
          }}
        />

        <div style={{ flex: 1 }}>
          <div
            style={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: PALETTE.green,
              marginBottom: 6,
            }}
          >
            RAISE IN MEETING
          </div>
          {briefing.suggestedTopics.map((t, i) => (
            <div
              key={i}
              style={{
                fontSize: 12,
                color: PALETTE.black,
                marginBottom: 5,
                paddingLeft: 12,
                position: "relative",
                lineHeight: 1.35,
              }}
            >
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  color: PALETTE.green,
                  fontWeight: 700,
                }}
              >
                →
              </span>
              {t}
            </div>
          ))}
          {briefing.attendees.length > 0 && (
            <div
              style={{ marginTop: 8, fontSize: 11, color: PALETTE.black, opacity: 0.6 }}
            >
              With: {briefing.attendees.join(", ")}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function EinkDashboard() {
  const [now, setNow] = useState(new Date());
  const [data, setData] = useState<DashboardData>({
    messages: [],
    events: [],
    briefing: null,
    lastRefresh: new Date(),
    errors: [],
    loading: true,
  });

  // Tick clock every 30s (e-ink can handle this)
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);

  const refresh = useCallback(async () => {
    const errors: string[] = [];

    const [msgRes, calRes, briefRes] = await Promise.allSettled([
      fetch(`${API_BASE}/api/messages/urgent`).then((r) => r.json()),
      fetch(`${API_BASE}/api/calendar/today`).then((r) => r.json()),
      fetch(`${API_BASE}/api/briefing/next-meeting`).then((r) => r.json()),
    ]);

    const messages: UrgentMessage[] =
      msgRes.status === "fulfilled" ? msgRes.value.messages ?? [] : [];
    if (msgRes.status === "rejected" || msgRes.value?.error) {
      errors.push("Messages: " + (msgRes.value?.error ?? "fetch failed"));
    }

    const events: CalendarEvent[] =
      calRes.status === "fulfilled" ? calRes.value.events ?? [] : [];
    if (calRes.status === "rejected" || calRes.value?.error) {
      errors.push("Calendar: " + (calRes.value?.error ?? "fetch failed"));
    }

    const briefing: Briefing | null =
      briefRes.status === "fulfilled" ? briefRes.value.briefing ?? null : null;

    setData({
      messages,
      events,
      briefing,
      lastRefresh: new Date(),
      errors,
      loading: false,
    });
  }, []);

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, REFRESH_INTERVAL_MS);
    return () => clearInterval(t);
  }, [refresh]);

  const upcomingEvents = data.events.filter((e) => !e.isAllDay);
  const allDayEvents = data.events.filter((e) => e.isAllDay);

  return (
    <div
      style={{
        fontFamily: "'Georgia', 'Times New Roman', serif",
        background: PALETTE.white,
        color: PALETTE.black,
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        userSelect: "none",
        WebkitFontSmoothing: "antialiased",
      }}
    >
      {/* ── Header ─────────────────────────────────────── */}
      <div
        style={{
          background: PALETTE.black,
          color: PALETTE.white,
          padding: "10px 16px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexShrink: 0,
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: "0.05em" }}>
          {formatDateHeader(now)}
        </div>
        <div
          style={{
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: "-0.03em",
            fontFamily: "'Arial Narrow', 'Arial', sans-serif",
          }}
        >
          {formatClock(now)}
        </div>
      </div>

      {/* ── Error bar ─────────────────────────────────── */}
      {data.errors.length > 0 && (
        <div
          style={{
            background: PALETTE.red,
            color: PALETTE.white,
            fontSize: 11,
            padding: "4px 16px",
          }}
        >
          {data.errors.join(" · ")}
        </div>
      )}

      {/* ── Body ──────────────────────────────────────── */}
      <div
        style={{
          display: "flex",
          flex: 1,
          overflow: "hidden",
          borderTop: `2px solid ${PALETTE.black}`,
        }}
      >
        {/* ── Calendar column ───────────── */}
        <div
          style={{
            flex: 1,
            borderRight: `2px solid ${PALETTE.black}`,
            padding: "12px 14px",
            overflowY: "auto",
          }}
        >
          <SectionLabel>TODAY'S MEETINGS</SectionLabel>

          {allDayEvents.length > 0 && (
            <div style={{ marginBottom: 10 }}>
              {allDayEvents.map((e) => (
                <EventRow key={e.id} event={e} />
              ))}
              <div
                style={{
                  height: 1,
                  background: PALETTE.black,
                  opacity: 0.1,
                  margin: "8px 0",
                }}
              />
            </div>
          )}

          {data.loading ? (
            <div style={{ fontSize: 12, opacity: 0.5 }}>Loading…</div>
          ) : upcomingEvents.length === 0 ? (
            <div
              style={{
                fontSize: 13,
                color: PALETTE.green,
                fontStyle: "italic",
              }}
            >
              Clear schedule today
            </div>
          ) : (
            upcomingEvents.map((e) => <EventRow key={e.id} event={e} />)
          )}
        </div>

        {/* ── Messages column ───────────── */}
        <div
          style={{
            flex: 1,
            padding: "12px 14px",
            overflowY: "auto",
          }}
        >
          <SectionLabel>
            URGENT MESSAGES
            {data.messages.length > 0 && (
              <span
                style={{
                  marginLeft: 6,
                  background: PALETTE.red,
                  color: PALETTE.white,
                  borderRadius: "50%",
                  width: 16,
                  height: 16,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 10,
                  fontWeight: 700,
                }}
              >
                {data.messages.length}
              </span>
            )}
          </SectionLabel>

          {data.loading ? (
            <div style={{ fontSize: 12, opacity: 0.5 }}>Loading…</div>
          ) : data.messages.length === 0 ? (
            <div
              style={{
                fontSize: 13,
                color: PALETTE.green,
                fontStyle: "italic",
              }}
            >
              No urgent messages
            </div>
          ) : (
            data.messages.map((m) => <MessageCard key={m.id} msg={m} />)
          )}
        </div>
      </div>

      {/* ── Briefing panel ────────────────────────────── */}
      {data.briefing && (
        <div
          style={{
            borderTop: `2px solid ${PALETTE.black}`,
            flexShrink: 0,
          }}
        >
          <div style={{ padding: "6px 14px 2px" }}>
            <SectionLabel>NEXT MEETING BRIEFING</SectionLabel>
          </div>
          <BriefingPanel briefing={data.briefing} />
        </div>
      )}

      {/* ── Footer ────────────────────────────────────── */}
      <div
        style={{
          borderTop: `1px solid ${PALETTE.black}`,
          padding: "3px 14px",
          display: "flex",
          justifyContent: "space-between",
          fontSize: 10,
          color: PALETTE.black,
          opacity: 0.4,
          flexShrink: 0,
        }}
      >
        <span>
          Refreshed {data.lastRefresh.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
        </span>
        <span>eink.monitor · {REFRESH_INTERVAL_MS / 1000}s cycle</span>
      </div>
    </div>
  );
}
