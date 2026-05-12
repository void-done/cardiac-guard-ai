// src/lib/sosAlert.ts
import twilio from "twilio";

let lastSOSTime = 0;
const SOS_COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes between alerts
let criticalStreak = 0;
const STREAK_NEEDED = 3; // 3 bad readings in a row before SMS fires

export function resetStreak() { criticalStreak = 0; }

export async function handleSOS(
  triggers: string[],
  bpm: number,
  score: number
): Promise<{ sent: boolean; reason: string }> {
  criticalStreak++;

  if (criticalStreak < STREAK_NEEDED) {
    return { sent: false, reason: `Streak ${criticalStreak}/${STREAK_NEEDED}` };
  }

  const now = Date.now();
  if (now - lastSOSTime < SOS_COOLDOWN_MS) {
    const minsLeft = Math.ceil((SOS_COOLDOWN_MS - (now - lastSOSTime)) / 60000);
    return { sent: false, reason: `Cooldown: ${minsLeft} min remaining` };
  }

  // Check env vars before trying to send
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_PHONE_NUMBER;
  const contacts = process.env.SOS_CONTACTS;

  if (!sid || !token || !from || !contacts) {
    return { sent: false, reason: "Twilio not configured in .env.local" };
  }

  const client = twilio(sid, token);
  const numbers = contacts.split(",").map((n) => n.trim());
  const patient = process.env.PATIENT_NAME || "Patient";
  const time = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });

  const body =
    `🚨 CARDIAC ALERT — ${patient}\n` +
    `Time: ${time}\n` +
    `BPM: ${bpm} | Risk Score: ${score}/100\n` +
    `Alert: ${triggers.join(", ")}\n` +
    `Please check immediately or call 108.`;

  try {
    await Promise.all(
      numbers.map((to) =>
        client.messages.create({ body, from, to })
      )
    );
    lastSOSTime = now;
    criticalStreak = 0;
    return { sent: true, reason: `SMS sent to ${numbers.length} contact(s)` };
  } catch (err: any) {
    return { sent: false, reason: err.message };
  }
}