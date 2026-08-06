import {
  dateAliases,
  dayAliases,
  fuzzyMatchText,
  monthAliases,
  normalizeText,
} from "@/lib/fuzzy-match";
import { SEASON_ALIASES, seasonForMonth } from "@/lib/season";

export type OrientTimeFields = Record<"day" | "date" | "month" | "year" | "season", string>;
export type OrientPlaceFields = Record<"floor" | "place" | "town" | "county" | "country", string>;

export type SmmseTimeFields = Record<"year" | "season" | "month" | "date" | "dayOfWeek", string>;
export type SmmsePlaceFields = Record<"country" | "state" | "city" | "street" | "room", string>;

export type GeocodedPlace = {
  town: string;
  county: string;
  country: string;
} | null;

export function scoreOrientationTime(fields: OrientTimeFields, now = new Date()): number {
  const checks = [
    fuzzyMatchText(fields.day, dayAliases(now.getDay()), 1),
    fuzzyMatchText(fields.date, dateAliases(now.getDate()), 0),
    fuzzyMatchText(fields.month, monthAliases(now.getMonth()), 1),
    normalizeText(fields.year) === String(now.getFullYear()),
    fuzzyMatchText(fields.season, SEASON_ALIASES[seasonForMonth(now.getMonth() + 1)] ?? [], 1),
  ];
  return checks.filter(Boolean).length;
}

export function scoreOrientationPlace(
  fields: OrientPlaceFields,
  geo: GeocodedPlace,
  geoDenied: boolean
): number {
  if (geoDenied || !geo) {
    return Object.values(fields).filter((v) => v.trim().length > 0).length;
  }

  let score = 0;
  if (fields.floor.trim()) score += 1;
  if (fields.place.trim()) score += 1;
  if (fuzzyMatchText(fields.town, [geo.town], 2)) score += 1;
  if (fuzzyMatchText(fields.county, [geo.county], 2)) score += 1;
  if (fuzzyMatchText(fields.country, [geo.country], 2)) score += 1;
  return score;
}

export function scoreSmmseTime(fields: SmmseTimeFields, now = new Date()): number {
  const checks = [
    normalizeText(fields.year) === String(now.getFullYear()),
    fuzzyMatchText(fields.season, SEASON_ALIASES[seasonForMonth(now.getMonth() + 1)] ?? [], 1),
    fuzzyMatchText(fields.month, monthAliases(now.getMonth()), 1),
    fuzzyMatchText(fields.date, dateAliases(now.getDate()), 0),
    fuzzyMatchText(fields.dayOfWeek, dayAliases(now.getDay()), 1),
  ];
  return checks.filter(Boolean).length;
}

export function scoreSmmsePlace(
  fields: SmmsePlaceFields,
  geo: { city: string; state: string; country: string } | null,
  geoDenied: boolean
): number {
  if (geoDenied || !geo) {
    return Object.values(fields).filter((v) => v.trim().length > 0).length;
  }

  let score = 0;
  if (fuzzyMatchText(fields.country, [geo.country], 2)) score += 1;
  if (fuzzyMatchText(fields.state, [geo.state], 2)) score += 1;
  if (fuzzyMatchText(fields.city, [geo.city], 2)) score += 1;
  if (fields.street.trim()) score += 1;
  if (fields.room.trim()) score += 1;
  return score;
}

export type MocaOrientFields = Record<
  "date" | "month" | "year" | "day" | "place" | "city",
  string
>;

/** MoCA orientation /6: date, month, year, day, place, city. */
export function scoreMocaOrientation(
  fields: MocaOrientFields,
  geo: { city: string } | null,
  geoDenied: boolean,
  now = new Date()
): number {
  let score = 0;
  if (fuzzyMatchText(fields.date, dateAliases(now.getDate()), 0)) score += 1;
  if (fuzzyMatchText(fields.month, monthAliases(now.getMonth()), 1)) score += 1;
  if (normalizeText(fields.year) === String(now.getFullYear())) score += 1;
  if (fuzzyMatchText(fields.day, dayAliases(now.getDay()), 1)) score += 1;
  // Place name is self-reported (clinic / home / building) — credit if non-empty.
  if (fields.place.trim()) score += 1;
  if (geoDenied || !geo?.city) {
    if (fields.city.trim()) score += 1;
  } else if (fuzzyMatchText(fields.city, [geo.city], 2)) {
    score += 1;
  }
  return score;
}
