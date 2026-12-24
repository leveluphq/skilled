## What to study for a JavaScript interview

Work down this list in order. Each topic uses the ones above it, so don't start with promises if closures are still fuzzy.

<table>
<thead><tr><th>Topic</th><th>What you should be able to do</th><th>Practice</th></tr></thead>
<tbody>
<tr><td>Types and equality</td><td>Say what <code>==</code> converts, list the falsy values, and compare two objects</td><td><a href="/guides/javascript-equality">Equality</a></td></tr>
<tr><td>Scope and closures</td><td>Explain <code>var</code>, <code>let</code>, and <code>const</code>, and write a counter with a private variable</td><td><a href="/guides/javascript-closures">Closures</a></td></tr>
<tr><td><code>this</code></td><td>Look at a call and say what <code>this</code> is, then fix a method that lost it</td><td><a href="/course/fix-this">Fix this</a></td></tr>
<tr><td>Array methods</td><td>Pick between <code>map</code>, <code>filter</code>, <code>reduce</code>, and <code>find</code>, and write the first three yourself</td><td><a href="/course/array-methods">Array methods</a></td></tr>
<tr><td>Objects and prototypes</td><td>Explain how an object finds a method it doesn't have, and copy a nested object</td><td><a href="/guides/javascript-prototypes">Prototypes</a></td></tr>
<tr><td>The event loop</td><td>Put logs from a promise, a timer, and normal code in the right order</td><td><a href="/guides/javascript-event-loop">Event loop</a></td></tr>
<tr><td>Promises and <code>async</code>/<code>await</code></td><td>Handle an error, run calls at the same time, and write <code>Promise.all</code></td><td><a href="/course/build-a-javascript-promise">Build a promise</a></td></tr>
<tr><td>Timers</td><td>Write debounce and throttle, and say when to use each</td><td><a href="/course/debounce">Debounce</a>, <a href="/course/throttle">throttle</a></td></tr>
<tr><td>Browser events</td><td>Explain bubbling and handle clicks on a long list with one listener</td><td><a href="/guides/javascript-event-delegation">Event delegation</a></td></tr>
<tr><td>Data structures and algorithms</td><td>Solve common array, string, hash map, and tree problems in JavaScript</td><td><a href="/interview-prep/javascript">JavaScript preparation</a></td></tr>
</tbody>
</table>

After that, read the job post. If it lists React, TypeScript, or Node.js, those come next.

## The kinds of questions you'll get

The same topic can be tested in very different ways, and it helps to practice each one.

- **Explain it.** "What is a closure?" Answer in a sentence, then give a small example.
- **What does this print?** You trace a few lines of code by hand. The [output quiz](/tools/javascript-output-questions) is good practice.
- **Write it.** Build something you'd normally import, such as `debounce`, `map`, or an event emitter.
- **Fix it.** You get broken code and explain what's wrong before you change it.
- **Build it.** Make a small piece of a page, such as an [autocomplete box](/guides/autocomplete-system-design).
- **Solve it.** A regular algorithm problem, in JavaScript.

## Frontend vs. Node.js interviews

The language questions are the same. What's around them changes.

<table>
<thead><tr><th>Frontend</th><th>Node.js</th></tr></thead>
<tbody>
<tr><td>The DOM, event bubbling, and event delegation</td><td>Streams, files, and event emitters</td></tr>
<tr><td>Rendering, layout, and why a page feels slow</td><td>What blocks the event loop and slows down every request</td></tr>
<tr><td>Cookies, storage, CORS, and cross-site scripting</td><td>Checking input, logging in, and keeping secrets safe</td></tr>
<tr><td>Canceling old requests in the browser</td><td>Retries, timeouts, and limiting how much runs at once</td></tr>
<tr><td>CSS, accessibility, and usually a framework</td><td>Databases, caching, and designing an API</td></tr>
</tbody>
</table>

## A two-week study plan

This takes about an hour a day. If you already know a topic, use the time to write the code from memory.

<table>
<thead><tr><th>Days</th><th>What to do</th></tr></thead>
<tbody>
<tr><td>1 and 2</td><td>Types, equality, scope, and hoisting. Answer the first two groups of <a href="/course/javascript-interview-questions">JavaScript interview questions</a> out loud.</td></tr>
<tr><td>3 and 4</td><td>Closures and <code>this</code>. Do <a href="/course/fix-this">Fix this</a>, then write <code>bind</code> yourself.</td></tr>
<tr><td>5 and 6</td><td>Write <code>map</code>, <code>filter</code>, and <code>reduce</code>. Read about prototypes, because that's where they live.</td></tr>
<tr><td>7</td><td>Rest, or redo whichever one you had to look up.</td></tr>
<tr><td>8 and 9</td><td>The event loop and promises. Trace five output questions by hand, then build a promise with <code>then</code> and <code>catch</code>.</td></tr>
<tr><td>10 and 11</td><td>Debounce, throttle, and an <a href="/course/pub-sub-and-event-driven-programming">event emitter</a>.</td></tr>
<tr><td>12 and 13</td><td>Two algorithm problems a day in JavaScript, such as <a href="/course/target-two-sum/walkthrough">Two Sum</a> and <a href="/course/valid-brackets/walkthrough">Valid Parentheses</a>.</td></tr>
<tr><td>14</td><td>A practice interview. Pick one question to explain and one to write, set a timer, and talk the whole way through.</td></tr>
</tbody>
</table>

Two weeks is enough to review topics you've used before. If JavaScript or algorithms are new to you, give yourself longer. The [30-day plan](/study-plans/30-day-coding-interview-plan) covers the algorithm side.

## Common mistakes

- **Only reading.** An answer can make sense on the page and still be hard to say. Close the page and explain it, or write the code from an empty file.
- **Only practicing algorithms.** You can be good at trees and still get stuck when someone asks why `this` is `undefined`.
- **Memorizing output questions.** The interviewer will change one line. Learn why each line prints when it does.
- **Studying the rare parts first.** Generators and proxies are interesting, but closures, `this`, and promises come up far more often in question lists.
- **Going quiet while you code.** Say what you're about to write and why. It's a skill of its own, and [you can practice it](/guides/explain-your-interview-solution).

## Questions people ask

### Can I use JavaScript for algorithm questions?

Usually, yes. Ask the recruiter which languages are allowed. JavaScript has a hash map (`Map`), a set (`Set`), and arrays that work as stacks. It doesn't have a built-in heap or a fast queue, so learn how you'd handle those. Remember that `sort` needs a compare function for numbers.

### How long does it take to prepare for a JavaScript interview?

If you use JavaScript at work, plan on about two weeks of an hour a day to review. If you're still learning the language, a few months is more realistic. A good test is whether you can write debounce and `map` without looking anything up.

### Should I study React or JavaScript first?

JavaScript. Hooks depend on closures, lists depend on `map`, and most confusing React bugs are JavaScript bugs. Then study React if the job uses it.

### What should I say when I don't know the answer?

Say which part you do know, then reason through the rest out loud. "I don't remember what order those run in, but I know promise callbacks run before timers, so I'd expect this" is much better than a guess with no reason.

## What to practice next

1. [JavaScript interview questions](/course/javascript-interview-questions): 63 short questions with answers. See how many you can explain today.
2. [Fix this](/course/fix-this): the first coding exercise in this part of the course.
3. [JavaScript coding problems](/topics/javascript): everything here that you write yourself.
