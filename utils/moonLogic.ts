const SYNODIC_MONTH = 29.530588853;
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14, 0);

export type MoonPhaseName =
  | "new"
  | "waxing-crescent"
  | "first-quarter"
  | "waxing-gibbous"
  | "full"
  | "waning-gibbous"
  | "last-quarter"
  | "waning-crescent";

export type MoonState = {
  phase: number;
  phaseName: MoonPhaseName;
  isAuctionOpen: boolean;
  fullMoonAt: Date;
  nextFullMoonAt: Date;
  auctionOpensAt: Date;
  msUntilAuctionOpens: number;
};

function normalizePhase(phase: number): number {
  const normalized = phase % 1;
  return normalized < 0 ? normalized + 1 : normalized;
}

export function getMoonPhase(date: Date): number {
  const daysSinceKnown =
    (date.getTime() - KNOWN_NEW_MOON) / (1000 * 60 * 60 * 24);
  return normalizePhase(daysSinceKnown / SYNODIC_MONTH);
}

export function getMoonPhaseName(phase: number): MoonPhaseName {
  if (phase < 0.0625 || phase >= 0.9375) return "new";
  if (phase < 0.1875) return "waxing-crescent";
  if (phase < 0.3125) return "first-quarter";
  if (phase < 0.4375) return "waxing-gibbous";
  if (phase < 0.5625) return "full";
  if (phase < 0.6875) return "waning-gibbous";
  if (phase < 0.8125) return "last-quarter";
  return "waning-crescent";
}

function refineToFullMoon(approx: Date): Date {
  let timestamp = approx.getTime();

  for (let i = 0; i < 24; i++) {
    const phase = getMoonPhase(new Date(timestamp));
    const delta = phase - 0.5;

    if (Math.abs(delta) < 0.00001) {
      break;
    }

    timestamp -= delta * SYNODIC_MONTH * 24 * 60 * 60 * 1000;
  }

  return new Date(timestamp);
}

export function getNextFullMoon(from: Date): Date {
  const phase = getMoonPhase(from);
  const daysUntil =
    phase <= 0.5
      ? (0.5 - phase) * SYNODIC_MONTH
      : (1.5 - phase) * SYNODIC_MONTH;

  const approx = new Date(from.getTime() + daysUntil * 24 * 60 * 60 * 1000);
  return refineToFullMoon(approx);
}

export function getPreviousFullMoon(from: Date): Date {
  const phase = getMoonPhase(from);
  const daysSince =
    phase >= 0.5
      ? (phase - 0.5) * SYNODIC_MONTH
      : (phase + 0.5) * SYNODIC_MONTH;

  const approx = new Date(from.getTime() - daysSince * 24 * 60 * 60 * 1000);
  return refineToFullMoon(approx);
}

export function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function endOfLocalDay(date: Date): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    23,
    59,
    59,
    999,
  );
}

export function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isFullMoonDay(date: Date): boolean {
  const previous = getPreviousFullMoon(date);
  const next = getNextFullMoon(date);

  return isSameLocalDay(date, previous) || isSameLocalDay(date, next);
}

export function getAuctionOpensAt(from: Date): Date {
  const nextFullMoon = getNextFullMoon(from);
  const openAt = startOfLocalDay(nextFullMoon);

  if (openAt.getTime() <= from.getTime() && isFullMoonDay(from)) {
    const followingFullMoon = getNextFullMoon(
      new Date(endOfLocalDay(from).getTime() + 1),
    );
    return startOfLocalDay(followingFullMoon);
  }

  if (openAt.getTime() <= from.getTime()) {
    const followingFullMoon = getNextFullMoon(
      new Date(from.getTime() + SYNODIC_MONTH * 24 * 60 * 60 * 1000 * 0.5),
    );
    return startOfLocalDay(followingFullMoon);
  }

  return openAt;
}

export function isAuctionOpen(
  date: Date,
  devOverride?: boolean | null,
): boolean {
  if (devOverride === true) return true;
  if (devOverride === false) return false;
  return isFullMoonDay(date);
}

export function getMoonState(
  date: Date = new Date(),
  devOverride?: boolean | null,
): MoonState {
  const phase = getMoonPhase(date);
  const fullMoonAt = isSameLocalDay(date, getPreviousFullMoon(date))
    ? getPreviousFullMoon(date)
    : getNextFullMoon(date);
  const nextFullMoonAt = getNextFullMoon(date);
  const auctionOpensAt = getAuctionOpensAt(date);
  const msUntilAuctionOpens = Math.max(0, auctionOpensAt.getTime() - date.getTime());

  return {
    phase,
    phaseName: getMoonPhaseName(phase),
    isAuctionOpen: isAuctionOpen(date, devOverride),
    fullMoonAt,
    nextFullMoonAt,
    auctionOpensAt,
    msUntilAuctionOpens,
  };
}

export function formatCountdown(ms: number): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
} {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds };
}

export function getMsUntilEndOfLocalDay(date: Date = new Date()): number {
  return Math.max(0, endOfLocalDay(date).getTime() - date.getTime());
}

export function formatRemainingHours(ms: number): string {
  const { hours, minutes } = formatCountdown(ms);
  return `${hours} Ч ${minutes} М`;
}
