export interface ReviewRecord {
  level: number;
  due: number;
}
export function scheduleReview(
  previous: ReviewRecord | undefined,
  remembered: boolean,
  now: number,
): ReviewRecord {
  const level = remembered ? Math.min(5, (previous?.level || 0) + 1) : 0;
  const days = [0, 1, 3, 7, 14, 30][level];
  return { level, due: now + (remembered ? days * 86400000 : 600000) };
}

export function readReviews(value: string | null, ids: string[]): Record<string, ReviewRecord> {
  try {
    const parsed = JSON.parse(value || '{}');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      ids
        .filter((id) => {
          const record = parsed[id];
          return (
            record &&
            Number.isInteger(record.level) &&
            record.level >= 0 &&
            record.level <= 5 &&
            Number.isFinite(record.due) &&
            record.due >= 0 &&
            record.due <= 8640000000000000
          );
        })
        .map((id) => [id, { level: parsed[id].level, due: parsed[id].due }]),
    );
  } catch {
    return {};
  }
}
