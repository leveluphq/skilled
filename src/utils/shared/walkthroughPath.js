/**
 * A concept lesson explains itself. A problem has two pages: the lesson, where
 * you write your own solution, and the walkthrough, which explains one.
 *
 * @param {{ lesson: string, kind?: string, languages: string[] }} page
 * @param {string} [language] opens the page on this language's code
 */
const walkthroughPath = (page, language) => {
  const path = `/course/${page.lesson}${page.kind ? '' : '/walkthrough'}`;
  return language && page.languages.includes(language) ? `${path}#${language}` : path;
};

module.exports = { walkthroughPath };
