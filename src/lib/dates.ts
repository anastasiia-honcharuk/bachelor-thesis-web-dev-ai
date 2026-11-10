// Today's date in the Czech timezone as "YYYY-MM-DD" (the same format as Postgres "date" columns).
// Using the server's timezone could be off by one day around midnight.
export function getTodayInPrague(): string {
  // The "en-CA" locale happens to format dates as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Prague" }).format(new Date());
}

const millisecondsPerDay = 24 * 60 * 60 * 1000;

// Number of whole days from one "YYYY-MM-DD" date to another: ("2026-11-10", "2026-11-13") → 3.
// Both dates are read as UTC midnight, so daylight saving time changes cannot shift the result.
export function daysBetween(fromDate: string, toDate: string): number {
  const from = new Date(`${fromDate}T00:00:00Z`);
  const to = new Date(`${toDate}T00:00:00Z`);
  return (to.getTime() - from.getTime()) / millisecondsPerDay;
}

// The current month in the Czech timezone as "YYYY-MM" (the value format of <input type="month">)
export function getCurrentMonthInPrague(): string {
  return getTodayInPrague().slice(0, 7);
}
