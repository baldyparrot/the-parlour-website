#!/usr/bin/env node
/**
 * One-time Google Calendar OAuth2 authorization.
 * Run this on your Mac to get a refresh token for the server.
 *
 * Usage:
 *   cp .env.example .env           # fill in GOOGLE_CLIENT_ID and SECRET first
 *   cd server && node scripts/gcal-auth.mjs
 */

import { createInterface } from "readline";
import { google } from "googleapis";
import "dotenv/config";

const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;

if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
  console.error(
    "Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your .env file first."
  );
  process.exit(1);
}

const oauth2Client = new google.auth.OAuth2(
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  "urn:ietf:wg:oauth:2.0:oob"
);

const authUrl = oauth2Client.generateAuthUrl({
  access_type: "offline",
  scope: ["https://www.googleapis.com/auth/calendar.readonly"],
  prompt: "consent",
});

console.log("\nOpen this URL in your browser and authorise the app:\n");
console.log(authUrl);
console.log();

const rl = createInterface({ input: process.stdin, output: process.stdout });
rl.question("Paste the authorisation code here: ", async (code) => {
  rl.close();
  const { tokens } = await oauth2Client.getToken(code.trim());
  console.log("\nAdd this to your .env file:\n");
  console.log(`GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`);
  console.log();
});
