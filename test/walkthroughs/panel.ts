import fs from 'fs';
import path from 'path';

/** What the published page shows for one language: its code block and the note under it. */
export function publishedPanel(lesson: string, language: string) {
  const page = fs.readFileSync(
    path.join(process.cwd(), 'src/content/lesson-walkthroughs', lesson, 'walkthrough.mdx'),
    'utf8',
  );
  const [, panel] = page.split(`<LanguagePanel language="${language}">`);
  if (!panel) throw new Error(`${lesson} shows no ${language} code`);
  return panel.split('</LanguagePanel>')[0];
}
