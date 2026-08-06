export function scoreRetrograde(scores: number[]): number {
  return scores.reduce((sum, s) => sum + s, 0);
}
