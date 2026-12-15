/** 70% ocena redakcji + 30% średnia opinii użytkowników. Bez opinii: tylko ocena redakcji. */
export function rankingScore(editorial: number, userAvg: number | null, reviewCount: number): number {
  if (reviewCount > 0 && userAvg !== null) return editorial * 0.7 + userAvg * 0.3;
  return editorial;
}
