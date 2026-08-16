import { ADDRESS_TARGET } from "@/data/retrograde-answers";
import { fuzzyMatchText, normalizeText } from "@/lib/fuzzy-match";

export type AddressFields = Record<
  "firstName" | "lastName" | "number" | "street" | "town" | "city",
  string
>;

export function addressTrialScore(trial: AddressFields): number {
  const firstOk = fuzzyMatchText(trial.firstName, [ADDRESS_TARGET.firstName], 2);
  const lastOk = fuzzyMatchText(trial.lastName, [ADDRESS_TARGET.lastName, "Kumar Singh"], 2);
  const numberOk = normalizeText(trial.number) === normalizeText(ADDRESS_TARGET.number);
  const streetOk = fuzzyMatchText(trial.street, [ADDRESS_TARGET.street], 2);
  const townOk = fuzzyMatchText(trial.town, [ADDRESS_TARGET.town], 2);
  const cityOk = fuzzyMatchText(trial.city, [ADDRESS_TARGET.city], 2);

  let score = 0;
  if (firstOk) score += 1;
  if (lastOk) score += 1;
  if (numberOk) score += 1;
  if (streetOk) score += 1;
  if (townOk) score += 1;
  if (cityOk) score += 1;
  if (firstOk && lastOk && numberOk && streetOk && townOk && cityOk) score += 1;
  return score;
}
