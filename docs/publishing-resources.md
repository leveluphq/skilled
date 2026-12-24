# Publishing guides and tools

Everything under `/learn`, and every lesson's written explanation, is plain MDX in this repository. The pages are public, built ahead of time, and need no account and no database. This page says where the words live, how to change them, and what to run before you publish. For running a site once it's live, see [Operating a Public Learning Site](./seo-operations.md).

## One page for each search

Decide which search a page is for before you write it, and check that we don't already have a page for that search. Two pages about the same thing compete with each other, and both rank lower. That's why:

- A concept, such as hash tables, has one page: `/course/hash-tables`. It holds the short answer, the video, the article and the code in ten languages.
- A problem has two, because people want two things. `/course/target-two-sum` is the editor. `/course/target-two-sum/walkthrough` is the written solution.
- No page is repeated for each programming language. The languages are tabs on one page, and `#python` in the address opens that tab.

If you join two pages or rename one, add a redirect in `next.config.js`.

## Where the words live

| Page | Source |
|---|---|
| Guides, patterns, topics, study plans, cheat sheets, language guides, tool pages | `src/content/resources/<section>/<slug>.mdx`, with its title, description and links in `catalog.json` beside it |
| A section's own page, such as `/patterns` | Title, description and card groups in `sections.json`. An `index.mdx` in the section's folder adds an article |
| The problem list on `/topics` | Collected from the tables in the topic pages |
| A problem's solution | `src/content/lesson-walkthroughs/curriculum/<lesson>.md`, with a note on each language in `manifest.json` beside it. The course's version of the code comes from the lesson itself |
| A concept lesson | The article in `src/content/lessons/<lesson>/`, plus `foundations/chapters/<lesson>.md` for the questions people ask and `foundations/manifest.json` for the code |
| Search titles, descriptions and short answers of lessons | `src/content/lesson-walkthroughs/answers.json` for problems, `metaTitle` and `metaDescription` in `hasura/seeds/course.json` for concepts |
| The name people search for when the course uses its own | `src/content/resources/lesson-names.json` |
| Videos | `src/content/videos/catalog.json` |

Some files are written by a script. They start with a comment that says so. Change the source, run the script, and commit both.

```bash
npm run contentgen:resources      # guides, tools, section pages, the problem list
npm run contentgen:walkthroughs   # written solutions and the parts of concept lessons
npm run contentgen:videos         # watch pages
npm run check:content             # links, headings, images, drawings, metadata
```

## Add a page

1. Add a record to `src/content/resources/catalog.json`: section, slug, title, description, dates, related pages and course lessons. Start the title with the words people search for and keep it under 60 characters. Keep the description under 155.
2. Write `src/content/resources/<section>/<slug>.mdx`. The title comes from the catalog, so start with the answer to the question in the title. Use `##` for the headings in the contents list.
3. If the section has groups in `sections.json`, add the page to one.
4. Run the scripts above.

### What an article can use

- `<CodeTabs name="bfs">` around Python, Java, C++ and JavaScript code blocks, in that order. Readers see one language at a time, and their choice is remembered.
- `<Steps title="..." frames={[...]} />` for a drawing that moves one step at a time. It can show rows of cells, grids, linked lists, trees and graphs. `src/components/pages/Resources/Steps.tsx` has the details, and any pattern page has an example.
- `<Picture src alt width height caption />` for an image. Say what the picture shows in `alt`.
- Tables in HTML. Markdown tables don't work here.
- Put anything with `<` or `{` in backticks, because MDX reads it as code.

### Write for the reader

- Answer the question first, on the first screen, in plain words. Then explain.
- Start from a small example or from how you'd do it by hand, and turn that into code.
- Check every number, and run every piece of code. Say so when something is only true in some cases.
- Don't invent experience, statistics or testimonials.
- Cut a paragraph if someone who typed that search wouldn't miss it. The scripts have a minimum length, and padding is not the way to reach it.
- Change a page's `updated` date when its content changes in a way a reader would notice.

## Check the code

Every solution on a page is run against test cases before it's published.

| What | Command | Cases |
|---|---|---|
| Solutions in `<CodeTabs>` | `npm run test:content:solutions` | `test/walkthroughs/approaches/` |
| The course's solutions in ten languages | `npm run test:content:curriculum -- --runInBand` | `test/walkthroughs/cases.ts` |
| Code of the concept lessons | `npm run test:content:foundations -- --runInBand` | `test/foundations/` |
| Code in single-language guides | `npm run test:content:languages` | `test/resource-examples/` |
| JavaScript examples and the output they promise | `npm test -- javascriptExamples` | The comments and output blocks in the page |

`test:content:solutions` needs Python, a JDK, a C++ compiler and Node.js. The curriculum and concept checks run JavaScript, TypeScript and Python by default. To run every language, set `WALKTHROUGH_LANGUAGES=all` or `FOUNDATION_LANGUAGES=all`. Java, Kotlin and C# use the compilers you have, chosen with `WALKTHROUGH_JAVA_HOME`, `WALKTHROUGH_KOTLINC` and `WALKTHROUGH_DOTNET`. C++, Go, Rust and Swift use Docker. On a Mac, `FOUNDATION_SWIFTC=/usr/bin/swiftc` uses the local Swift compiler instead. `test:content:languages` runs Python and TypeScript, and `--languages` adds others. A compiler you asked for and don't have is a failure, not a pass.

## Add or change a tool

A tool is a React component in `src/components/pages/Resources/tools/`. Name it in `toolComponents` in `src/scripts/generateResources.js`, add its catalog entry, its place in `sections.json` and its MDX, and run `contentgen:resources`.

The visualizers share one way of working. `SortingVisualizer.tsx` is the one to copy:

- A pure function in `src/utils/shared/`, such as `sortingSteps.ts`, runs the real algorithm and records one step for every moment worth seeing. The component only draws steps.
- `Visualizer.tsx` has the player, the colors, the legend, the step text and the code panel.
- The code panel shows the same algorithm in Python and JavaScript and marks the running line. A test runs that code and checks that every step names a line that exists.
- `useLinkedChoice` gives each choice an address, so a lesson can link to `/tools/sorting-visualizer#quick`.

Whatever someone types stays in their browser. Limit the size of the input so that a large one can't freeze the page. Every control needs a label, has to work from the keyboard, and should be at least 44 pixels high.

## Add a video

`src/content/videos/catalog.json` lists each public recording with its upload date, length, chapters and any corrections. This command checks every active recording on YouTube and saves its thumbnail:

```bash
python3 scripts/verify-lesson-videos.py --report /tmp/course-video-sources.json --write-thumbnails
npm run contentgen:videos
```

Chapter times come from the lesson's `data.ts`. Each `/watch/<slug>` page has the player, the short answer, and links to the chapters. Adding `?t=176` starts at that second.

## Lesson images

Pictures in lessons use `content/blocks/Image`, with the real width and height and an `alt` that says what the picture shows. `check:content` checks that the file exists and the size is right.

## Settings for your own site

| Variable | Purpose |
|---|---|
| `ROOT_URL` | The public address, such as `https://school.example`. Canonical links, the sitemap and structured data use it |
| `SITE_NAME`, `SITE_DESCRIPTION` | Name and default description |
| `SITE_IMAGE`, `SITE_LOGO` | Social image and publisher logo |
| `SITE_TWITTER` | Optional social account |
| `SITE_SOURCE_URL` | The repository your site runs from |
| `APP_STAGE` | Search engines are only allowed in when this is `production` |
| `SITE_INDEXABLE` | Set to `false` to stay out of search |
| `OPEN_ALL_LESSONS` | Set to `true` to open every lesson without an account |

`/sitemap.xml`, `/robots.txt`, `/manifest.json` and `/llms.txt` are made from the published pages when they're requested. Don't add files with those names to `public/`.

Pages describe themselves with JSON-LD through the `StructuredData` component: `Course` and `LearningResource` for lessons, `TechArticle` for articles, `WebApplication` for tools, `VideoObject` with its chapters for videos, and breadcrumbs everywhere. Only describe what's on the page. Don't add ratings, authors or offers that aren't real.

## Check a site

```bash
npm run check:seo -- --base-url http://localhost:3000 --report /tmp/seo-report.json
npm run test:seo-audit   # tests of the check itself
```

This opens every page we publish without signing in. It checks status codes, titles, descriptions, canonical links, structured data, the opening and closing words of each article, links, and the sitemap. The list of pages comes from your checkout, so check out the version that's live. If a local build uses the live address in its canonical links, add `--canonical-origin https://school.example`. For a preview that should stay out of search, add `--expect-noindex`.

CI runs the check on every pull request. The `Public SEO audit` workflow runs it weekly against the live site when the repository has a `PUBLIC_SITE_URL` variable. A pass means the pages are ready to be indexed. Only Search Console can say whether they are.

There are browser checks too. They need a running production build and an installed Playwright:

```bash
BROWSER_QA_PLAYWRIGHT=/path/to/playwright node test/seo/browser-course.cjs    # course list and navigation
BROWSER_QA_PLAYWRIGHT=/path/to/playwright node test/seo/browser-reading.cjs   # written pages and language tabs
BROWSER_QA_PLAYWRIGHT=/path/to/playwright node test/seo/browser-media.cjs     # videos and images
BROWSER_QA_PLAYWRIGHT=/path/to/playwright node test/foundations/browser.cjs   # every written lesson, phone and desktop
```

`BROWSER_QA_ORIGIN` picks the site, and `BROWSER_QA_OUTPUT` the folder for screenshots.

## Optional events

If `GOOGLE_TAG_MANAGER_ID` is set, the site adds these events to the data layer. They hold page addresses only, never code, answers or notes.

| Event | When |
|---|---|
| `learning_tool_interaction` | First button pressed in a tool |
| `learning_practice_open` | Someone goes from a page to an exercise |
| `learning_code_run_requested` | Someone runs code |
| `learning_rehearsal_started`, `learning_rehearsal_completed` | A mock interview starts or is finished |
