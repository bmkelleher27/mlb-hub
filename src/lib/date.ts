const MLB_TIMEZONE = "America/New_York";

/** MLB's "baseball day" follows US Eastern time, not UTC, since night games run past midnight UTC. */
export function todayMlbDate(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: MLB_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function isValidDateString(date: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date);
}

export function formatGameTime(iso: string): string {
  const time = new Intl.DateTimeFormat("en-US", {
    timeZone: MLB_TIMEZONE,
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
  return `${time} ET`;
}

export function shiftDate(date: string, deltaDays: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const shifted = new Date(Date.UTC(y, m - 1, d + deltaDays, 12));
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: MLB_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(shifted);
}

export function formatRecapDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: MLB_TIMEZONE,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(Date.UTC(y, m - 1, d, 12)));
}
