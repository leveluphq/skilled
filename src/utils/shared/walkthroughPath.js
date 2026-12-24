/**
 * Most lessons have one written walkthrough holding the code for every language.
 * A few are written separately for each language, and those entries name theirs.
 *
 * @param {{ lesson: string, language?: string, languages?: string[] }} page
 * @param {string} [language] opens a shared walkthrough on this language's code
 */
const walkthroughPath = (page, language) => {
  if (page.language) return `/course/${page.lesson}/${page.language}`;
  const path = `/course/${page.lesson}/walkthrough`;
  return language && page.languages?.includes(language) ? `${path}#${language}` : path;
};

module.exports = { walkthroughPath };
