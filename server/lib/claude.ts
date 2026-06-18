import Anthropic from "@anthropic-ai/sdk";
import { CalendarEvent } from "./gcal.js";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Cache briefings by event ID so we don't re-generate mid-meeting
const cache = new Map<string, { briefing: MeetingBriefing; generatedAt: Date }>();

export interface MeetingBriefing {
  eventId: string;
  title: string;
  startTime: Date;
  attendees: string[];
  bullets: string[];
  suggestedTopics: string[];
}

export async function generateBriefing(
  event: CalendarEvent
): Promise<MeetingBriefing> {
  const cached = cache.get(event.id);
  if (cached) return cached.briefing;

  const attendeeList =
    event.attendees.length > 0
      ? event.attendees.join(", ")
      : "no other attendees listed";

  const prompt = `You are a personal assistant preparing a quick briefing card for an upcoming meeting.

Meeting: ${event.title}
Time: ${event.startTime.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })} – ${event.endTime.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
Attendees: ${attendeeList}
${event.description ? `Notes/description: ${event.description}` : ""}
${event.location ? `Location: ${event.location}` : ""}

Provide a briefing in JSON with exactly this shape:
{
  "bullets": ["<3 concise bullet points about likely agenda, context, or key attendees>"],
  "suggestedTopics": ["<2-3 suggested talking points or questions to raise>"]
}

Be specific, practical, and brief. Each bullet max 12 words. Return only valid JSON.`;

  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 256,
    messages: [{ role: "user", content: prompt }],
  });

  const text =
    message.content[0].type === "text" ? message.content[0].text : "";

  let bullets: string[] = [];
  let suggestedTopics: string[] = [];

  try {
    const parsed = JSON.parse(text.replace(/```json\n?|\n?```/g, "").trim());
    bullets = parsed.bullets ?? [];
    suggestedTopics = parsed.suggestedTopics ?? [];
  } catch {
    // Fallback if JSON parse fails
    bullets = ["Review agenda with attendees", "Check notes from last meeting"];
    suggestedTopics = ["Any blockers?", "Next steps?"];
  }

  const briefing: MeetingBriefing = {
    eventId: event.id,
    title: event.title,
    startTime: event.startTime,
    attendees: event.attendees,
    bullets,
    suggestedTopics,
  };

  cache.set(event.id, { briefing, generatedAt: new Date() });
  return briefing;
}
