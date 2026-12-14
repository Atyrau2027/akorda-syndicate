export function formatTrillions(trillions: number): string {
  if (trillions >= 1) {
    return `$${trillions.toFixed(2)}T`;
  }
  return `$${Math.round(trillions * 1000)}B`;
}

export function formatScore(score: number): string {
  return Math.round(score).toLocaleString('ru-RU');
}
