/** Estimate gross labor capacity. No implementation cost or cash savings assumed. */
export function estimate(cases: number, minutes: number, rate: number, percent: number) {
  if (![cases, minutes, rate, percent].every(n => Number.isFinite(n) && n >= 0) ||
    cases > 1000000 || minutes > 1440 || rate > 10000 || percent > 100) return null;
  const hours = cases * 12 * minutes / 60;
  return { hours, annual: hours * rate, recovered: hours * percent / 100, value: hours * rate * percent / 100 };
}
