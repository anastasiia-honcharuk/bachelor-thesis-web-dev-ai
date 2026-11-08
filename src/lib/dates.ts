// Today's date in the Czech timezone as "YYYY-MM-DD" (the same format as Postgres "date" columns).
// Using the server's timezone could be off by one day around midnight.
export function getTodayInPrague(): string {
  // The "en-CA" locale happens to format dates as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Prague" }).format(new Date());
}
