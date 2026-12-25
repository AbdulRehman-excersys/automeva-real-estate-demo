/** Fixed-date US holidays on which the demo brokerage does not show homes. */
const FIXED_HOLIDAYS = new Set(["1-1", "7-4", "12-25"]);

export function isBusinessDay(date: Date): boolean {
  const weekend = date.getDay() === 0 || date.getDay() === 6;
  return !weekend && !FIXED_HOLIDAYS.has(`${date.getMonth() + 1}-${date.getDate()}`);
}

/** The n-th business day after (or, for negative n, before) `from`. */
export function addBusinessDays(from: Date, n: number): Date {
  const date = new Date(from);
  const step = n < 0 ? -1 : 1;
  for (let left = Math.abs(n); left > 0;) {
    date.setDate(date.getDate() + step);
    if (isBusinessDay(date)) left--;
  }
  return date;
}
