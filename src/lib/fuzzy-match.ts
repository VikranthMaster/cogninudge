export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s]/g, " ")
    .replace(/\bof\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function levenshtein(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));

  for (let i = 0; i < rows; i++) dp[i][0] = i;
  for (let j = 0; j < cols; j++) dp[0][j] = j;

  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[rows - 1][cols - 1];
}

export function fuzzyMatchText(
  typed: string,
  accepted: string[],
  maxDistance = 2
): boolean {
  const normalized = normalizeText(typed);
  if (!normalized) return false;

  for (const candidate of accepted) {
    const target = normalizeText(candidate);
    if (!target) continue;
    if (normalized === target) return true;
    if (normalized.includes(target) || target.includes(normalized)) return true;
    if (levenshtein(normalized, target) <= maxDistance) return true;
  }
  return false;
}

const DAY_NAMES = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

const MONTH_NAMES = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

export function dayAliases(dayIndex: number): string[] {
  const full = DAY_NAMES[dayIndex];
  return [full, full.slice(0, 3)];
}

export function monthAliases(monthIndex: number): string[] {
  const full = MONTH_NAMES[monthIndex];
  return [full, full.slice(0, 3), String(monthIndex + 1), String(monthIndex + 1).padStart(2, "0")];
}

export function dateAliases(day: number): string[] {
  const d = String(day);
  const padded = d.padStart(2, "0");

  // Ordinal suffix
  const mod10 = day % 10;
  const mod100 = day % 100;
  let suffix = "th";
  if (mod10 === 1 && mod100 !== 11) suffix = "st";
  else if (mod10 === 2 && mod100 !== 12) suffix = "nd";
  else if (mod10 === 3 && mod100 !== 13) suffix = "rd";

  const ordinal = `${d}${suffix}`;
  return [d, padded, ordinal, `the ${ordinal}`];
}
