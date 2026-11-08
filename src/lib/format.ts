const czkFormatter = new Intl.NumberFormat("cs-CZ", {
  style: "currency",
  currency: "CZK",
  maximumFractionDigits: 0,
});

// 2500 → "2 500 Kč"
export function formatCzk(amount: number): string {
  return czkFormatter.format(amount);
}

// Dates from Postgres "date" columns have no time, so they are formatted in UTC
// to avoid shifting to the previous day.
const dateFormatter = new Intl.DateTimeFormat("cs-CZ", { timeZone: "UTC" });

// "2026-11-20" → "20. 11. 2026"
export function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(`${isoDate}T00:00:00Z`));
}
