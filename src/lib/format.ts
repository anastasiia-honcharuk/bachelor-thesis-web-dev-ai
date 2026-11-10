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

const monthFormatter = new Intl.DateTimeFormat("cs-CZ", {
  timeZone: "UTC",
  month: "long",
  year: "numeric",
});

// Payment period "2026-11-01" → "listopad 2026"
export function formatMonth(isoDate: string): string {
  return monthFormatter.format(new Date(`${isoDate}T00:00:00Z`));
}

// Days left until a competition, with the correct Czech plural:
// 0 → "Dnes", 1 → "1 den", 2–4 → "3 dny", 5 and more → "12 dní"
export function formatDaysRemaining(days: number): string {
  if (days === 0) {
    return "Dnes";
  }
  if (days === 1) {
    return "1 den";
  }
  if (days <= 4) {
    return `${days} dny`;
  }
  return `${days} dní`;
}

// Timestamp (e.g. when a payment was paid) → "20. 11. 2026" in Czech time
const timestampDateFormatter = new Intl.DateTimeFormat("cs-CZ", { timeZone: "Europe/Prague" });

export function formatTimestampDate(timestamp: string): string {
  return timestampDateFormatter.format(new Date(timestamp));
}
