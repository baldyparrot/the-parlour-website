import { google, calendar_v3 } from "googleapis";

export interface CalendarEvent {
  id: string;
  title: string;
  startTime: Date;
  endTime: Date;
  isAllDay: boolean;
  attendees: string[];
  description: string;
  location: string;
  meetUrl: string | null;
  status: "confirmed" | "tentative" | "cancelled";
  isNext: boolean;
}

function buildOAuth2Client() {
  const client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    "urn:ietf:wg:oauth:2.0:oob"
  );
  client.setCredentials({
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
  });
  return client;
}

function parseMeetUrl(event: calendar_v3.Schema$Event): string | null {
  if (event.hangoutLink) return event.hangoutLink;
  const entryPoints = event.conferenceData?.entryPoints ?? [];
  const video = entryPoints.find((e) => e.entryPointType === "video");
  return video?.uri ?? null;
}

export async function getTodayEvents(): Promise<CalendarEvent[]> {
  const auth = buildOAuth2Client();
  const cal = google.calendar({ version: "v3", auth });

  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(now);
  endOfDay.setHours(23, 59, 59, 999);

  const res = await cal.events.list({
    calendarId: "primary",
    timeMin: startOfDay.toISOString(),
    timeMax: endOfDay.toISOString(),
    singleEvents: true,
    orderBy: "startTime",
    maxResults: 20,
  });

  const items = res.data.items ?? [];
  const events: CalendarEvent[] = [];

  for (const item of items) {
    if (item.status === "cancelled") continue;

    const isAllDay = Boolean(item.start?.date && !item.start?.dateTime);
    const startTime = isAllDay
      ? new Date(item.start!.date! + "T00:00:00")
      : new Date(item.start!.dateTime!);
    const endTime = isAllDay
      ? new Date(item.end!.date! + "T23:59:59")
      : new Date(item.end!.dateTime!);

    events.push({
      id: item.id ?? "",
      title: item.summary ?? "(No title)",
      startTime,
      endTime,
      isAllDay,
      attendees: (item.attendees ?? [])
        .filter((a) => !a.self)
        .map((a) => a.displayName ?? a.email ?? "")
        .filter(Boolean),
      description: item.description ?? "",
      location: item.location ?? "",
      meetUrl: parseMeetUrl(item),
      status: (item.status as CalendarEvent["status"]) ?? "confirmed",
      isNext: false,
    });
  }

  // Mark the next upcoming event
  const upcoming = events.find((e) => e.endTime > now && !e.isAllDay);
  if (upcoming) upcoming.isNext = true;

  return events;
}
