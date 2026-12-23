// Builds the code runner's images that the local code runner uses, one per
// language (docs/README.md, "Run Lesson Code"). The images, and the agent in
// them that compiles and runs each program, come from the code runner
// (github.com/treyhuffine/isobox); this repo pins the ones it uses.
//
//   node scripts/runner-images.js                 # every language
//   node scripts/runner-images.js javascript python
//
// It builds them from a checkout of the code runner: RUNNER_REPO, or
// ../isobox next to this repo.

const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// The code runner release that makes these images. The docs and the CI workflow
// check out the same one (a test checks), so its next release can't change
// what this repo builds.
const RELEASE = 'v1.3.0';

// Keep in step with the `docker.image` of each runtime in
// src/services/server/runner/runtimes (a test checks). The tag is the
// language image's, then the code runner's release.
const IMAGES = {
  javascript: { image: 'runner/javascript:24.22.0-slim-r5' },
  typescript: { image: 'runner/typescript:7.0.2-1-r5' },
  python: { image: 'runner/python:3.14.8-1-r5' },
  java: { image: 'runner/java:25.0.4.1-1-r5' },
  cpp: { image: 'runner/cpp:16.2.0-1-r5' },
  csharp: { image: 'runner/csharp:10.0.402-noble-r5' },
  go: { image: 'runner/go:1.27.2-r5' },
  kotlin: { image: 'runner/kotlin:2.4.21-r5' },
  swift: { image: 'runner/swift:6.4.1-noble-r5' },
  rust: { image: 'runner/rust:1.99.0-slim-r5' },
};

module.exports = { IMAGES, RELEASE };

const runnerRepo = () => {
  const candidates = [process.env.RUNNER_REPO, path.join(__dirname, '../../isobox')];
  return candidates.find(
    (dir) => dir && fs.existsSync(path.join(dir, 'scripts/images.js')),
  );
};

if (require.main === module) {
  const requested = process.argv.slice(2);
  const languages = requested.length ? requested : Object.keys(IMAGES);
  const unknown = languages.filter((language) => !IMAGES[language]);

  if (unknown.length) {
    console.error(
      `Unknown language: ${unknown.join(', ')}. Choose from: ${Object.keys(IMAGES).join(', ')}`,
    );
    process.exit(1);
  }

  const repo = runnerRepo();

  if (!repo) {
    console.error(
      'The images come from the code runner. Clone it next to this repo, or set RUNNER_REPO to a checkout:\n\n  ' +
        `git clone --branch ${RELEASE} https://github.com/treyhuffine/isobox ../isobox\n`,
    );
    process.exit(1);
  }

  // The checkout must make the images this repo pins
  const listed = spawnSync('node', [path.join(repo, 'scripts/images.js'), 'list'], {
    encoding: 'utf8',
  });
  const theirs = JSON.parse(listed.stdout || '{}');
  const different = languages.filter((language) => theirs[language] !== IMAGES[language].image);

  if (different.length) {
    console.error(
      `${repo} makes other images than this repo pins (${different
        .map((language) => `${language}: ${theirs[language] || 'none'}, not ${IMAGES[language].image}`)
        .join('; ')}). Check out the code runner release this repo uses, ${RELEASE}, or update the pins.`,
    );
    process.exit(1);
  }

  const result = spawnSync('node', [path.join(repo, 'scripts/images.js'), 'build', ...languages], {
    stdio: 'inherit',
  });
  process.exitCode = result.status === 0 ? 0 : 1;
}
