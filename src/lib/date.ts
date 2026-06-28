const MLB_TIMEZONE = "America/New_York";

// MLB's schedule "day" runs on US Eastern time, not the visitor's local
// date, so "today" always means the slate the league considers current.
export function todayMlbDateString(): string {
  return formatParts(new Date());
}

function formatParts(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: MLB_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== "literal") map[part.type] = part.value;
  }
  return `${map.year}-${map.month}-${map.day}`;
}

export function addDays(dateString: string, delta: number): string {
  const [y, m, d] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() + delta);
  return date.toISOString().slice(0, 10);
}

export function formatGameTime(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: MLB_TIMEZONE,
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso)) + " ET";
}

export function formatDateHeading(dateString: string): string {
  const [y, m, d] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d, 12));
  return new Intl.DateTimeFormat("en-US", {
    timeZone: MLB_TIMEZONE,
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(date);
}
