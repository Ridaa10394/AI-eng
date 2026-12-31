export const MAX_PLAN_DAYS = 30;

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfUtcDay(date) {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

export function inclusiveDaysUntil(deadline, now = new Date()) {
  return Math.round((startOfUtcDay(deadline) - startOfUtcDay(now)) / DAY_MS) + 1;
}

export function checkPlanWindow(deadline) {
  const days = inclusiveDaysUntil(deadline);
  if (days <= 0) {
    return { ok: false, error: "Study goal deadline has already passed" };
  }
  if (days > MAX_PLAN_DAYS) {
    return { ok: false, error: `AI plans support up to ${MAX_PLAN_DAYS} days; this deadline is ${days} days away` };
  }
  return { ok: true, days };
}
