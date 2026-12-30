// "Place of the Day": one state or Union Territory per calendar day, the same for everyone,
// cycling through all 36 before any repeats. Used by /today, the home-screen shortcut and the
// Android home-screen widget (android-wrappers/map-explorer), which reads the same order from an exported JSON file
// (`npm run build:widget`) and is tested against this code for hundreds of dates.

import { STATES, type StateInfo } from "./content";

/** First day of the cycle and the step through the list (shares no factor with 36). */
export const CYCLE_START = "2026-01-01";
export const CYCLE_STEP = 7;

/** Every place in LGD-code order: the list the daily pick steps through. */
export const PLACE_ORDER: readonly StateInfo[] = [...STATES].sort((a, b) => a.lgd - b.lgd);

/** Days since 2026-01-01 for a YYYY-MM-DD date (UTC, so time zones agree). */
const dayNumber = (day: string) => Math.floor((Date.parse(`${day}T00:00:00Z`) - Date.parse(`${CYCLE_START}T00:00:00Z`)) / 86400000);

export function placeOfDay(day: string): StateInfo {
  const n = PLACE_ORDER.length;
  // Step through the list by a number that shares no factor with 36, so neighbours in LGD order
  // aren't picked on consecutive days, but every place still comes up once every 36 days.
  const i = (((dayNumber(day) * CYCLE_STEP) % n) + n) % n;
  return PLACE_ORDER[i];
}

/** Which of the place's facts to show on a day (picked by the day's last digit). */
export const factIndexOfDay = (day: string, factCount: number) => (day.charCodeAt(day.length - 1) + factCount) % factCount;

/** A YYYY-MM-DD string that is a real calendar date, or "". */
export function validDay(x: string | null | undefined): string {
  if (!x || !/^\d{4}-\d{2}-\d{2}$/.test(x)) return "";
  const t = Date.parse(`${x}T00:00:00Z`);
  return Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== x ? "" : x;
}
