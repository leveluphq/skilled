function checks(): void {
  const ensure = (value: boolean): void => {
    if (!value) throw new Error('A published TypeScript collections example failed');
  };
  const counts = countItems([0, 0, 1]);
  ensure(counts.size === 2 && counts.get(0) === 2 && counts.get(1) === 1);
  ensure(countItems([]).size === 0);
  const first = { id: 1 };
  ensure(countItems([first, first, { id: 1 }]).size === 2);
  const words = groupBy(['eat', 'tab', 'tea', 'bat'], (word) => [...word].sort().join(''));
  ensure(JSON.stringify([...words.values()]) === '[["eat","tea"],["tab","bat"]]');

  // The claims the page makes in its text.
  const map = new Map<string | number, number>([[1, 1], ['1', 2]]);
  ensure(map.size === 2);
  (map as unknown as Record<string, number>)['apple'] = 3;
  ensure(map.size === 2 && !map.has('apple'));
  ensure(JSON.stringify(new Set([1])) === '{}');
  ensure(new Map<string, number>(JSON.parse(JSON.stringify([...new Map([['a', 1]])]))).get('a') === 1);
  const frozen: ReadonlyMap<string, number> = new Map([['a', 1]]);
  // @ts-expect-error A ReadonlyMap has no set.
  ensure(typeof frozen.set === 'function');
  // @ts-expect-error A Record with listed keys must have all of them.
  const partial: Record<'a' | 'b', number> = { a: 1 };
  ensure(partial.a === 1);
}
