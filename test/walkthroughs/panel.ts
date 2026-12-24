import fs from 'fs';
import path from 'path';

/** What the published page shows for one language: its code block and the note under it. */
export function publishedPanel(lesson: string, language: string) {
  const folder = path.join(process.cwd(), 'src/content/lesson-walkthroughs', lesson);
  const file = ['walkthrough.mdx', 'code.mdx']
    .map((name) => path.join(folder, name))
    .find((name) => fs.existsSync(name));
  if (!file) throw new Error(`${lesson} has no published code`);
  const page = fs.readFileSync(file, 'utf8');
  const [, panel] = page.split(`<LanguagePanel language="${language}">`);
  if (!panel) throw new Error(`${lesson} shows no ${language} code`);
  return panel.split('</LanguagePanel>')[0];
}
