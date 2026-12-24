import names from 'content/resources/lesson-names.json';

interface LessonName {
  name: string;
  leetcode?: number;
  /** The lesson changes the well-known problem slightly. */
  similar?: boolean;
}

/** The name people search for, when a lesson uses its own or a problem is on LeetCode. */
export const lessonName = (slug: string) =>
  (names as Record<string, LessonName | undefined>)[slug];

/** The LeetCode problem a solution answers, such as "LeetCode 200". */
export const leetcodeName = (slug: string) => {
  const known = lessonName(slug);
  if (!known?.leetcode) return null;
  return known.similar
    ? `Similar to LeetCode ${known.leetcode}, ${known.name}`
    : `LeetCode ${known.leetcode}`;
};

export const knownAs = (slug: string, title: string) => {
  const known = lessonName(slug);
  if (!known) return null;
  const number = known.leetcode ? `LeetCode ${known.leetcode}` : '';
  if (known.name === title) return number ? `Also on LeetCode as problem ${known.leetcode}` : null;
  return `${known.similar ? 'Similar to' : 'Also known as'} ${known.name}${
    number ? ` (${number})` : ''
  }`;
};
