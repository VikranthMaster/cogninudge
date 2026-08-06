import { ADDRESS_TARGET } from "@/data/retrograde-answers";
import { fuzzyMatchText, normalizeText } from "@/lib/fuzzy-match";

export type AddressFields = Record<"name" | "number" | "street" | "town" | "county", string>;

export function addressTrialScore(trial: AddressFields): number {
  let score = 0;
  if (fuzzyMatchText(trial.name, [ADDRESS_TARGET.name], 2)) score += 1;
  if (normalizeText(trial.number) === normalizeText(ADDRESS_TARGET.number)) score += 1;
  if (fuzzyMatchText(trial.street, [ADDRESS_TARGET.street], 2)) score += 1;
  if (fuzzyMatchText(trial.town, [ADDRESS_TARGET.town], 2)) score += 1;
  if (fuzzyMatchText(trial.county, [ADDRESS_TARGET.county], 2)) score += 1;
  return score;
}
