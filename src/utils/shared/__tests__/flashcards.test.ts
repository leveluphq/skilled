import { ankiFile, decks, flashcards } from '../flashcards';

it('has an answer for every card and a different id for each', () => {
  expect(new Set(flashcards.map(({ id }) => id)).size).toBe(flashcards.length);
  expect(new Set(flashcards.map(({ front }) => front)).size).toBe(flashcards.length);
  for (const { back, code } of flashcards) {
    expect(back.join('').length).toBeGreaterThan(5);
    if (code) expect(Object.keys(code)).toEqual(['python', 'java', 'cpp', 'javascript']);
  }
});

it('keeps the ids that browsers saved review dates under', () => {
  expect(flashcards.map(({ id }) => id)).toEqual(
    expect.arrayContaining([
      'signed-subarray',
      'sorted-pair',
      'first-true',
      'unweighted-path',
      'next-warmer',
      'stream-top-k',
      'all-subsets',
      'nonadjacent',
      'unique-window',
      'static-ranges',
      'duplicates-boundary',
      'not-a-window',
    ]),
  );
});

it('writes one line with three fields for each card in the Anki file', () => {
  const lines = ankiFile(flashcards, 'cpp').trimEnd().split('\n');
  const cards = lines.filter((line) => !line.startsWith('#'));
  expect(lines[0]).toBe('#separator:tab');
  expect(cards).toHaveLength(flashcards.length);
  for (const card of cards) expect(card.split('\t')).toHaveLength(3);
  expect(new Set(cards.map((card) => card.split('\t')[2]))).toEqual(
    new Set(decks.map((deck) => `Skilled.dev::${deck}`)),
  );
  const window = cards.find((card) => card.startsWith('Write a sliding window'))!;
  expect(window).toContain('&lt;');
  expect(window).not.toMatch(/<(?!\/?pre|br>)/);
});
