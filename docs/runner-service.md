# The Code Runner

Lesson code runs on the **code runner** ([treyhuffine/isobox](https://github.com/treyhuffine/isobox)), a separate project: one image per language with a small Go agent inside that compiles and runs a program, and the hosts that run those images. This repo pins the images it uses and sends the runner each lesson program.

- **Locally**, the app runs each program in a throwaway container of the language's image, on your machine's Docker (`CODE_RUNNER=docker`, the default; [6. Run Lesson Code](README.md#6-run-lesson-code)).
- **On the website**, it sends each program to a hosted code runner (`CODE_RUNNER=service`). A public website can't use Docker: Vercel has none, and strangers' code needs stronger isolation than containers sharing a kernel. The hosted runner gives each run a fresh container, its own VM on Cloudflare.

Both speak the same API, so a run behaves the same way in either.

## Getting the images

Clone the code runner next to this repo (or set `RUNNER_REPO` to a checkout), then build the languages you'll use:

```bash
git clone --branch v1.3.0 https://github.com/treyhuffine/isobox ../isobox
npm run runner:images javascript python java   # or with no names, all ten
```

`scripts/runner-images.js` lists the image tags this repo uses (`runner/<language>:<version>-r<release>`), and stops if the checkout makes different ones: check out the release this repo uses (`git -C ../isobox fetch --tags && git -C ../isobox checkout v1.3.0`). To move to a newer one, update `RELEASE` and the tags in that script, each runtime's `docker.image`, and the release in the docs and `.github/workflows/ci.yml` together. A test lists any that differ.

## Using a hosted runner from the app

```env
CODE_RUNNER=service
RUNNER_SERVICE_URL=https://<the runner's address>
RUNNER_SERVICE_SECRET=<the runner's shared secret>
```

Each run happens inside the run-code request, so the request waits for it: a cold start, compiling and running take a few seconds, up to about 45 s at worst. `vercel.json` gives that route 60 seconds.

Deploying a runner (on Cloudflare Containers, or any Docker host) is in the code runner's `docs/hosting.md`.

## What the app sends

`POST /v1/run` with `Authorization: Bearer <RUNNER_SERVICE_SECRET>` (`src/services/server/runner/backends/service.ts`), or the same request on the agent's stdin in a local container (`backends/docker.ts`):

```json
{
  "language": "java",
  "source": "...the learner's code, the harness and the driver...",
  "stdin": "...a nonce and the tests...",
  "limits": { "cpuSeconds": 5, "wallSeconds": 10, "memoryKb": 512000, "outputKb": 1024 },
  "sourceFile": "Main.java",
  "compileCommand": "javac ... Main.java",
  "runCommand": "java ... Main"
}
```

The code runner has its own compile and run commands for each language, but the lessons' harnesses need theirs (C#'s entry point, Swift's crash reports), so the app always sends the ones in its runtimes (`runtimes/<language>.ts`, `docker`). The answer says what became of the program:

```json
{
  "status": "ok",
  "stdout": "...",
  "stderr": "",
  "exitCode": 0,
  "wallSeconds": 0.41,
  "compileOutput": ""
}
```

`backends/runner.ts` turns it into the outcome the rest of the app reads, the way Judge0 would report it. `status` is `ok`, `failed`, `compile_error`, `timed_out`, `out_of_memory` or `output_limit`. An `error` instead, with a code and a message, means the runner itself failed or refused the request.

## Checking a deployment

The `Runner canary` workflow (`.github/workflows/canary.yml`) runs count-islands in every language through `https://api.isobox.ai` once a day, with the runner's secret from the repository's `RUNNER_SERVICE_SECRET`, and GitHub emails when it fails. Run it by hand from the Actions tab after a deploy.

The conformance suite can run every lesson's reference solutions, starters and harness controls through any deployment:

```bash
CONFORMANCE_RUNNER=service RUNNER_SERVICE_URL=<url> RUNNER_SERVICE_SECRET=<secret> npm run conformance
```

To try it locally, build the images, start the code runner's dispatcher (`RUNNER_SERVICE_SECRET=test node ../isobox/scripts/images.js dispatch`) and run the suite against `http://localhost:8787`.

## Security

- **Each run is a fresh container:** a VM on Cloudflare, and gVisor on a Docker host. Nothing a program leaves behind reaches the next one.
- **Program limits:** programs run as `nobody`, with no network and no capabilities, and with limits on CPU time, wall-clock time, output size, processes and memory.
- **The shared secret** keeps others from using the hosted runner to run their code. The run-code route also limits how often each learner can run code (see the rate limits in `docs/README.md`).
- **Not hardened:** the local Docker backend is for running your own code on your own machine.
