type YearlyEvent = { month: number; day: number; showDaysBefore: number };

const DAY = 86_400_000;
const argentineDate = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });

/** Calendar days left until the event in Argentina, or `null` out of season. */
export function daysUntil({ month, day, showDaysBefore }: YearlyEvent, now: Date): number | null {
  const [year, currentMonth, currentDay] = argentineDate.format(now).split("-").map(Number);
  const today = Date.UTC(year, currentMonth - 1, currentDay);
  const thisYear = Date.UTC(year, month - 1, day);
  const next = today <= thisYear ? thisYear : Date.UTC(year + 1, month - 1, day);
  const days = Math.round((next - today) / DAY);
  return days <= showDaysBefore ? days : null;
}

export function countdownText(days: number): string {
  if (days === 0) return "¡Es hoy!";
  return days === 1 ? "Falta 1 día." : `Faltan ${days} días.`;
}
