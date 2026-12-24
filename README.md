# Skilled.dev

Skilled.dev is an interactive coding interview prep course: 66 published lessons on data structures, algorithms and interview questions, including 28 published coding problems with runner assets in JavaScript, TypeScript, Python, Java, C++, C#, Go, Kotlin, Swift and Rust. Two additional runner exercises remain drafts. The languages available to execute depend on the configured runner backend.

It's a full-stack TypeScript app:

- a Next.js web app, with the lessons written in MDX
- a Hasura + Postgres backend
- a code runner that runs learners' code in a throwaway container per run: on your machine in Docker, or on a hosted runner service for a public site
- optional integrations for OAuth login, email and error tracking

## Explore the learning library

The official site is [skilled.dev](https://skilled.dev). Start with the [course](https://skilled.dev/course), [public guides](https://skilled.dev/learn), or [preparation paths for all ten languages](https://skilled.dev/interview-prep).

Everything below is free to read and use without an account:

- **[Visualizers](https://skilled.dev/tools)**: [sorting](https://skilled.dev/tools/sorting-visualizer), [pathfinding](https://skilled.dev/tools/pathfinding-visualizer), [graphs](https://skilled.dev/tools/graph-visualizer), [recursion](https://skilled.dev/tools/recursion-visualizer), [dynamic programming](https://skilled.dev/tools/dynamic-programming-visualizer), [binary search trees, AVL and red-black trees](https://skilled.dev/tools/binary-search-tree-visualizer), [heaps](https://skilled.dev/tools/heap-visualizer), [the JavaScript event loop](https://skilled.dev/tools/javascript-event-loop-visualizer) and more, each with its code beside the drawing.
- **[LeetCode patterns](https://skilled.dev/patterns)**: 17 patterns, the clue that gives each one away, and a template in Python, Java, C++ and JavaScript.
- **[DSA interview questions](https://skilled.dev/topics)**: a checklist of more than 160 problems by topic, with a hint for each.
- **Written solutions** to 28 classic problems, such as [Two Sum](https://skilled.dev/course/target-two-sum/walkthrough) and [Number of Islands](https://skilled.dev/course/count-islands/walkthrough), in Python, Java, C++, JavaScript, TypeScript, C#, Go, Kotlin, Swift and Rust.
- **[Video lessons](https://skilled.dev/watch)** for the whole course, with chapters.
- **[Study plans](https://skilled.dev/study-plans)** and **[cheat sheets](https://skilled.dev/reference)**, including one for [each language](https://skilled.dev/interview-prep).

Found a mistake, or have a clearer way to explain something? The words are plain MDX files. [Publishing Guides and Tools](./docs/publishing-resources.md) says where they are and how to check a change.

## Quick Start

You need Node.js 24, Docker and the Hasura CLI v2.48.10; [Prerequisites](./docs/README.md#prerequisites) has the install commands. Then, from the repo root:

```bash
nvm use                 # Node.js 24, from .nvmrc
npm ci
npm run setup:env       # .env.local from .env.example, with new secrets

docker compose -f hasura/docker-compose.yml up -d     # Hasura and Postgres, on port 8080

# The local-only admin secret from hasura/docker-compose.yml
export HASURA_GRAPHQL_ENDPOINT=http://localhost:8080   # or the port you moved Hasura to
export HASURA_GRAPHQL_ADMIN_SECRET=changeme_changeme_changeme_changeme_changeme_changeme_changeme_changeme_changeme_changeme
hasura --project hasura migrate apply --database-name default
hasura --project hasura metadata apply
node scripts/course-seed.js apply                     # the course's categories and lessons

npm run runner:images javascript python   # Docker images to run lesson code; with no names, all ten languages
npm run dev
```

Open http://localhost:3000/course. Every lesson opens without an account, and Run Code runs in Docker on your machine. Logging in is optional and needs an OAuth app; see [Logging In](./docs/README.md#logging-in).

`npm run check:setup` checks each of these steps and says how to fix the first one that isn't done. If another program has port 8080, it names a free port and the commands that move Hasura there ([Troubleshooting](./docs/README.md#troubleshooting)). With the app running, it also runs a lesson's code in every language you have images for.

With a coding agent, ask it to set up the repo. The steps it needs are in [`.agents/skills/local-setup`](./.agents/skills/local-setup/SKILL.md), which is also at `.claude/skills/local-setup` for Claude Code.

## Documentation

- [Running Skilled.dev Locally](./docs/README.md): setup step by step, environment variables, running lesson code (with or without Docker), changing lessons, tests, and troubleshooting. The running app has a shorter version at `/docs`.
- [Adding a Language](./docs/adding-a-language.md): how the code runner works, and what a new language needs.
- [The Code Runner](./docs/runner-service.md): how lesson code runs, locally and on the website, on the code runner ([treyhuffine/isobox](https://github.com/treyhuffine/isobox)).
- [Scripts](./scripts/README.md): the course seed, lesson checks and generators.
- [Publishing Guides and Tools](./docs/publishing-resources.md): where the written pages live, how to change them and check the code in them, and the settings for your own site.
- [Operating a Public Learning Site](./docs/seo-operations.md): release verification, public access checks, Search Console, learning events, and maintenance.

## Tech Stack

- Next.js 12 + React 17 + TypeScript (`src/`)
- Apollo Client + GraphQL proxy (`src/pages/api/graphql.ts`)
- Hasura GraphQL Engine v2 + Postgres 16 (`hasura/`)
- Styled Components + MDX content system
- Lesson code (`src/services/server/runner/`) runs on the code runner ([treyhuffine/isobox](https://github.com/treyhuffine/isobox)): its images in Docker locally, and a hosted runner on the website
- Optional: OAuth (GitHub, Google, Facebook), Brevo (Sendinblue) email, Sentry, Judge0

## Repo Layout

- `src/`: web app pages, API routes, UI components, services
- `src/content/lessons/`: the lessons: text, code snippets in every language, starting code, solutions and tests
- `hasura/`: Docker setup, migrations, metadata, and the course seed (`hasura/seeds/course.json`)
- `test/conformance/`: runs every lesson's solutions and starting code in every language
- `scripts/`: the course seed, runner images, generators and lesson checks
- `docs/`: developer documentation

## About the Instructor

Skilled.dev is created and taught by [Trey Huffine](https://x.com/treyhuffine).

I have been a professional software engineer since 2015, worked as an engineer at early-stage and large startups, and interviewed hundreds of candidates while helping shape hiring processes. This curriculum reflects what consistently works in real interviews.

You can find all lessons and more free content here:

- YouTube: [youtube.com/@levelupdev](https://www.youtube.com/@levelupdev?sub_confirmation=1)
- X (Twitter): [@treyhuffine](https://x.com/treyhuffine)
- LinkedIn: [@treyhuffine](https://www.linkedin.com/in/treyhuffine)

## Contributing

Contributions are welcome. High-impact areas:

- additional lesson content and explanations
- more language support for coding problem solutions/tests ([Adding a Language](./docs/adding-a-language.md))
- developer experience improvements in local setup and tooling

Start with the [local setup](./docs/README.md). Before opening a pull request, run `npm run ts` and `npm test`, and for changes to lessons' code or the runner, the conformance suite for what you changed ([Tests and Checks](./docs/README.md#tests-and-checks)). CI runs all of them on every pull request.

## License

[MIT](./LICENSE)
