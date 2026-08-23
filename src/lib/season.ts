/** India meteorological seasons by calendar month (1-indexed). */
export function seasonForMonth(month: number): string {
  if (month === 12 || month <= 2) return "winter";
  if (month <= 6) return "summer";
  if (month <= 9) return "monsoon";
  return "autumn";
}

export const SEASON_ALIASES: Record<string, string[]> = {
  winter: ["winter", "winters"],
  summer: ["summer", "summers"],
  monsoon: ["monsoon", "monsoons", "rainy", "rainey", "rainy season", "rains"],
  autumn: ["autumn", "fall", "post-monsoon"],
};
