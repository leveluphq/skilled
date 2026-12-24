const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { imageSize } = require('./checkLessonImages');
const { headingId } = require('../utils/shared/headings');

const root = path.resolve(__dirname, '../..');
const solutionLanguages = ['python', 'java', 'cpp', 'javascript'];

const within = (list, length, what) => {
  for (const at of list || [])
    if (!Number.isInteger(at) || at < 0 || at >= length)
      throw new Error(`${what} ${at} is outside it`);
};

/** A wrong position draws nothing, so a step could quietly disagree with its text. */
function checkFrame(frame) {
  const known = ['text', 'rows', 'grid', 'list', 'tree', 'graph', 'values'];
  for (const key of Object.keys(frame))
    if (!known.includes(key)) throw new Error(`unknown "${key}"`);
  if (typeof frame.text !== 'string' || frame.text.length < 15) throw new Error('has no text');
  if (!known.slice(1, 6).some((key) => frame[key])) throw new Error('has no drawing');
  for (const row of frame.rows || []) {
    if (!Array.isArray(row.cells)) throw new Error('has a row without cells');
    for (const key of ['on', 'done', 'off']) within(row[key], row.cells.length, `row ${key}`);
    within(Object.values(row.pointers || {}), row.cells.length, 'pointer');
  }
  if (frame.list) {
    const { nodes, links } = frame.list;
    for (const key of ['on', 'done', 'off']) within(frame.list[key], nodes.length, `list ${key}`);
    within(Object.values(frame.list.pointers || {}), nodes.length, 'pointer');
    if (
      links &&
      (links.length !== nodes.length - 1 ||
        links.some((link) => !['next', 'prev', 'none'].includes(link)))
    )
      throw new Error('needs one link between each pair of nodes');
  }
  if (frame.tree) {
    const { nodes } = frame.tree;
    nodes.forEach((node, at) => {
      if (at && node !== null && (nodes[Math.floor((at - 1) / 2)] ?? null) === null)
        throw new Error(`has a tree node ${node} without a parent`);
    });
    for (const key of ['on', 'done', 'off'])
      for (const at of frame.tree[key] || [])
        if ((nodes[at] ?? null) === null) throw new Error(`tree ${key} ${at} is not a node`);
  }
  if (frame.grid) {
    const cells = frame.grid.cells.map((row) => (typeof row === 'string' ? row.split('') : row));
    if (new Set(cells.map((row) => row.length)).size !== 1) throw new Error('has an uneven grid');
    for (const key of ['on', 'done', 'off'])
      for (const [row, col] of frame.grid[key] || [])
        if (cells[row]?.[col] === undefined)
          throw new Error(`grid ${key} ${row},${col} is outside it`);
  }
  if (frame.graph) {
    const names = Object.keys(frame.graph.nodes);
    for (const name of [
      ...frame.graph.edges.flat(),
      ...['on', 'done', 'off'].flatMap((key) => frame.graph[key] || []),
    ])
      if (!names.includes(name)) throw new Error(`graph has no node ${name}`);
    for (const [x, y] of Object.values(frame.graph.nodes))
      if (x < 0 || x > 100 || y < 0 || y > 60)
        throw new Error('places a node outside the 100 by 60 board');
  }
}

/** Problems in the drawings, pictures, tabs and headings of one article's MDX. */
function articleIssues(source) {
  const issues = [];
  const prose = source.replace(/```[\s\S]*?```/g, '');
  const steps = [...prose.matchAll(/<Steps title="([^"]+)" frames=\{(\[[\s\S]*?\n\])\} \/>/g)];
  if (steps.length !== (prose.match(/<Steps\b/g) || []).length)
    issues.push(
      'Write each drawing as <Steps title="..." frames={[ ... ]} /> with the closing ] on its own line',
    );
  for (const [, title, frames] of steps) {
    try {
      const list = vm.runInNewContext(`(${frames})`, {}, { timeout: 1000 });
      if (list.length < 3 || list.length > 14) issues.push(`${title}: use 3 to 14 steps`);
      list.forEach((frame, index) => {
        try {
          checkFrame(frame);
        } catch (error) {
          issues.push(`${title}: step ${index + 1} ${error.message}`);
        }
      });
    } catch (error) {
      issues.push(`${title}: ${error.message}`);
    }
  }
  for (const [tag] of prose.matchAll(/<Picture\b[\s\S]*?\/>/g)) {
    const text = (name) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
    const number = (name) => Number(tag.match(new RegExp(`\\b${name}=\\{(\\d+)\\}`))?.[1]);
    const src = text('src') || '';
    if (!(text('alt') || '').trim()) issues.push(`Picture ${src} needs alt text`);
    const asset = path.resolve(root, 'public', src.replace(/^\//, ''));
    if (!src.startsWith('/images/') || !asset.startsWith(path.join(root, 'public') + path.sep)) {
      issues.push(`Picture ${src} must come from public/images`);
      continue;
    }
    if (src.endsWith('.svg')) {
      if (!fs.existsSync(asset)) issues.push(`Picture ${src} does not exist`);
      continue;
    }
    try {
      const [width, height] = imageSize(fs.readFileSync(asset));
      if (number('width') !== width || number('height') !== height)
        issues.push(`Picture ${src} is ${width} by ${height}`);
    } catch (error) {
      issues.push(`Picture ${src}: ${error.message}`);
    }
  }
  const names = [...source.matchAll(/<CodeTabs name="([^"]+)">\n([\s\S]*?)\n<\/CodeTabs>/g)];
  if (names.length !== (source.match(/<CodeTabs\b/g) || []).length)
    issues.push(
      'Write each set of tabs as <CodeTabs name="..."> with its code blocks and a closing tag on its own line',
    );
  if (new Set(names.map(([, name]) => name)).size !== names.length)
    issues.push('Two sets of tabs share a name');
  for (const [, name, body] of names)
    if ((body.match(/^```[a-z]+$/gm) || []).length < 2)
      issues.push(`Tabs ${name} need at least two languages`);
  const ids = [...prose.matchAll(/^###? (.+)$/gm)].map(([, title]) =>
    headingId(title.replace(/[`*_]/g, '')),
  );
  const repeated = ids.filter((id, index) => ids.indexOf(id) !== index);
  if (repeated.length) issues.push(`Two headings share the anchor ${repeated.join(', ')}`);
  return issues;
}

async function main(files) {
  const { compile } = await import('@mdx-js/mdx');
  const { resourceLinks } = require('./generateResources');
  const routes = new Set(
    require('../utils/server/discovery')
      .publicPaths()
      .map((item) => item.path),
  );
  let failed = false;
  for (const file of files) {
    const source = fs.readFileSync(file, 'utf8');
    const issues = articleIssues(source);
    try {
      await compile(source);
    } catch (error) {
      issues.push(`Does not compile: ${error.message}`);
    }
    for (const href of resourceLinks(source))
      if (href.startsWith('/') && !routes.has(href.split(/[?#]/)[0]))
        issues.push(`Links to ${href}, which is not a page`);
    const words = source
      .replace(/```[\s\S]*?```/g, '')
      .replace(/<[^>]+>/g, ' ')
      .split(/\s+/)
      .filter(Boolean).length;
    console.log(
      `${issues.length ? 'FIX ' : 'OK  '} ${path.relative(root, path.resolve(file))} (${words} words)`,
    );
    for (const issue of issues) console.log(`  - ${issue}`);
    failed = failed || issues.length > 0;
  }
  process.exitCode = failed ? 1 : 0;
}

module.exports = { articleIssues, solutionLanguages };
// node src/scripts/checkArticle.js <file.mdx> [...]
if (require.main === module) main(process.argv.slice(2));
