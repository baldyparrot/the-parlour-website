import { useEffect, useState, useCallback } from "react";

// ── Shared types ──────────────────────────────────────────────────────────────

export interface UrgentMessage {
  id: string;
  sender: string;
  handle: string;
  text: string;
  receivedAt: string;
  minutesAgo: number;
  urgencyScore: number;
  urgencyReasons: string[];
}

export interface CalendarEvent {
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

export interface Briefing {
  eventId: string;
  title: string;
  startTime: string;
  attendees: string[];
  bullets: string[];
  suggestedTopics: string[];
}

export interface DashboardData {
  messages: UrgentMessage[];
  events: CalendarEvent[];
  briefing: Briefing | null;
  lastRefresh: Date;
  errors: string[];
  loading: boolean;
}

// ── Formatters ────────────────────────────────────────────────────────────────

export function fmtTime(iso: string, uppercase = false): string {
  const t = new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return uppercase ? t.toUpperCase() : t;
}

export function fmtClock(d: Date): string {
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

export function fmtDateFull(d: Date): string {
  return d.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export function fmtDateShort(d: Date): string {
  return d
    .toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
    })
    .toUpperCase();
}

export function fmtAgo(minutesAgo: number): string {
  if (minutesAgo < 2) return "just now";
  if (minutesAgo < 60) return `${minutesAgo}m ago`;
  return `${Math.floor(minutesAgo / 60)}h ago`;
}

export function fmtUntil(iso: string): string {
  const diff = new Date(iso).getTime() - Date.now();
  if (diff < 0) return "now";
  const m = Math.round(diff / 60000);
  if (m < 60) return `in ${m}m`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem > 0 ? `in ${h}h ${rem}m` : `in ${h}h`;
}

// ── Data hook ─────────────────────────────────────────────────────────────────

const REFRESH_MS = 60_000;

export function useDashboardData(apiBase: string) {
  const [now, setNow] = useState(new Date());
  const [data, setData] = useState<DashboardData>({
    messages: [],
    events: [],
    briefing: null,
    lastRefresh: new Date(),
    errors: [],
    loading: true,
  });

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);

  const refresh = useCallback(async () => {
    const errors: string[] = [];
    const [msgRes, calRes, briefRes] = await Promise.allSettled([
      fetch(`${apiBase}/api/messages/urgent`).then((r) => r.json()),
      fetch(`${apiBase}/api/calendar/today`).then((r) => r.json()),
      fetch(`${apiBase}/api/briefing/next-meeting`).then((r) => r.json()),
    ]);

    const messages: UrgentMessage[] =
      msgRes.status === "fulfilled" ? (msgRes.value.messages ?? []) : [];
    if (msgRes.status === "rejected" || msgRes.value?.error)
      errors.push("Messages: " + (msgRes.value?.error ?? "fetch failed"));

    const events: CalendarEvent[] =
      calRes.status === "fulfilled" ? (calRes.value.events ?? []) : [];
    if (calRes.status === "rejected" || calRes.value?.error)
      errors.push("Calendar: " + (calRes.value?.error ?? "fetch failed"));

    const briefing: Briefing | null =
      briefRes.status === "fulfilled" ? (briefRes.value.briefing ?? null) : null;

    setData({ messages, events, briefing, lastRefresh: new Date(), errors, loading: false });
  }, [apiBase]);

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, REFRESH_MS);
    return () => clearInterval(t);
  }, [refresh]);

  return { data, now, refresh, REFRESH_MS };
}
