import { dateKey, plantLevel, skyFor, type CheckIn } from './checkin';

export type DayPlant = { date: string; checkin?: CheckIn; level: ReturnType<typeof plantLevel>; sky: ReturnType<typeof skyFor>; watered: boolean; waiting: boolean };

export function dayPlant(date: string, checkins: Record<string, CheckIn>, watered: Record<string, true>): DayPlant {
  const ch = checkins[date];
  if (!ch) return { date, level: 2, sky: 'estrelado', watered: false, waiting: true };
  const w = !!watered[date];
  return { date, checkin: ch, level: plantLevel(ch, w), sky: skyFor(ch), watered: w, waiting: false };
}

export function todayKey() {
  return dateKey();
}
