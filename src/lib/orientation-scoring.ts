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


