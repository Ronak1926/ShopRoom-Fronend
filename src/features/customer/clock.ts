/** Minutes after midnight (0-1439) as the "HH:MM" an <input type="time"> uses. */
export function minutesToTime(minutes: number): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

/** "HH:MM" back to minutes after midnight, or null when it is not a valid time. */
export function timeToMinutes(time: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours <= 23 && minutes <= 59 ? hours * 60 + minutes : null;
}

/** "10:30 pm" style text for a number of minutes after midnight. */
export function formatClock(minutes: number): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const hours = Math.floor(m / 60);
  const suffix = hours >= 12 ? "pm" : "am";
  const twelve = hours % 12 === 0 ? 12 : hours % 12;
  return `${twelve}:${String(m % 60).padStart(2, "0")} ${suffix}`;
}

/** The device's offset from UTC in minutes (India is +330), so the server can read quiet hours in local time. */
export function localUtcOffsetMinutes(now: Date = new Date()): number {
  return -now.getTimezoneOffset() || 0;
}
