import Database from "better-sqlite3";
import { homedir } from "os";
import { join } from "path";

export interface UrgentMessage {
  id: string;
  sender: string;
  handle: string;
  text: string;
  receivedAt: Date;
  minutesAgo: number;
  urgencyScore: number;
  urgencyReasons: string[];
}

const URGENCY_KEYWORDS = [
  "urgent", "asap", "emergency", "help", "call me", "right now",
  "important", "need you", "right away", "please call", "critical",
  "!!!", "need help", "stuck", "broken", "down", "crisis",
];

const CHAT_DB_PATH = join(homedir(), "Library", "Messages", "chat.db");

function scoreUrgency(text: string): { score: number; reasons: string[] } {
  const lower = text.toLowerCase();
  const reasons: string[] = [];
  let score = 0;

  for (const kw of URGENCY_KEYWORDS) {
    if (lower.includes(kw)) {
      score += 2;
      reasons.push(`contains "${kw}"`);
    }
  }

  // All caps words signal urgency
  const capsWords = text.match(/\b[A-Z]{3,}\b/g);
  if (capsWords && capsWords.length > 0) {
    score += 1;
    reasons.push("all-caps words");
  }

  // Multiple consecutive messages from same person (handled at caller)
  return { score, reasons };
}

export function getUrgentMessages(
  lookbackMinutes = 240,
  minScore = 1
): UrgentMessage[] {
  let db: InstanceType<typeof Database>;
  try {
    db = new Database(CHAT_DB_PATH, { readonly: true });
  } catch {
    throw new Error(
      `Cannot open iMessage database at ${CHAT_DB_PATH}. ` +
      "Ensure Full Disk Access is granted to the process in System Settings → Privacy & Security."
    );
  }

  const cutoff = Date.now() / 1000 - lookbackMinutes * 60;
  // macOS stores message dates as nanoseconds since 2001-01-01
  const appleCutoff = (cutoff - 978307200) * 1e9;

  const rows = db.prepare(`
    SELECT
      m.ROWID       AS id,
      h.id          AS handle,
      COALESCE(cn.display_name, h.id) AS sender,
      m.text,
      m.date        AS apple_date,
      m.is_from_me,
      m.is_read,
      (
        SELECT COUNT(*)
        FROM message m2
        WHERE m2.handle_id = m.handle_id
          AND m2.is_from_me = 0
          AND m2.date > m.date - 600000000000
          AND m2.date <= m.date
      ) AS burst_count
    FROM message m
    JOIN handle h ON h.ROWID = m.handle_id
    LEFT JOIN (
      SELECT cn.handle_id, cn.uncanonicalized_id AS display_name
      FROM chat_handle_join chj
      JOIN chat cn ON cn.ROWID = chj.chat_id
      LIMIT 1
    ) cn ON cn.handle_id = m.handle_id
    WHERE m.is_from_me = 0
      AND m.date > ?
      AND m.text IS NOT NULL
      AND m.text != ''
    ORDER BY m.date DESC
    LIMIT 50
  `).all(appleCutoff) as Array<{
    id: number;
    handle: string;
    sender: string;
    text: string;
    apple_date: number;
    is_from_me: number;
    is_read: number;
    burst_count: number;
  }>;

  db.close();

  const now = Date.now();
  const results: UrgentMessage[] = [];

  for (const row of rows) {
    const { score, reasons } = scoreUrgency(row.text);

    // Burst bonus: 3+ messages from same person in 10 mins
    let totalScore = score;
    if (row.burst_count >= 3) {
      totalScore += 2;
      reasons.push(`rapid burst (${row.burst_count} messages)`);
    }

    // Unread bonus
    if (!row.is_read) {
      totalScore += 1;
    }

    if (totalScore >= minScore) {
      // Convert Apple epoch (ns since 2001-01-01) to JS Date
      const unixMs = (row.apple_date / 1e9 + 978307200) * 1000;
      const receivedAt = new Date(unixMs);
      const minutesAgo = Math.round((now - unixMs) / 60000);

      results.push({
        id: String(row.id),
        sender: row.sender || row.handle,
        handle: row.handle,
        text: row.text,
        receivedAt,
        minutesAgo,
        urgencyScore: totalScore,
        urgencyReasons: reasons,
      });
    }
  }

  // Deduplicate by sender, keep highest score
  const bySender = new Map<string, UrgentMessage>();
  for (const msg of results) {
    const existing = bySender.get(msg.handle);
    if (!existing || msg.urgencyScore > existing.urgencyScore) {
      bySender.set(msg.handle, msg);
    }
  }

  return Array.from(bySender.values()).sort(
    (a, b) => b.urgencyScore - a.urgencyScore
  );
}
