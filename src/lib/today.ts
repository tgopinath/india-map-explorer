// "Place of the Day": one state or Union Territory per calendar day, the same for everyone,
// cycling through all 36 before any repeats. Used by /today and the home-screen shortcut.

import { STATES, type StateInfo } from "./content";

const ORDER = [...STATES].sort((a, b) => a.lgd - b.lgd);

/** Days since 2026-01-01 for a YYYY-MM-DD date (UTC, so time zones agree). */
const dayNumber = (day: string) => Math.floor((Date.parse(`${day}T00:00:00Z`) - Date.UTC(2026, 0, 1)) / 86400000);

export function placeOfDay(day: string): StateInfo {
  const n = ORDER.length;
  // Step through the list by a number that shares no factor with 36, so neighbours in LGD order
  // aren't picked on consecutive days, but every place still comes up once every 36 days.
  const i = (((dayNumber(day) * 7) % n) + n) % n;
  return ORDER[i];
}
