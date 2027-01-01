import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { parse } from 'parse5';

// Compare sources first. Starlight can generate a fallback for a missing translation.
const sources = new Map(readdirSync('src/content/docs', { recursive: true })
  .filter(file => /\.mdx?$/.test(file))
  .map(file => [file.replaceAll('\\', '/').replace(/\.mdx?$/, ''), file]));
const pages = new Set(sources.keys());
function examples(page, checkSteps) {
  const source = readFileSync('src/content/docs/' + sources.get(page), 'utf8').replaceAll('\r\n', '\n');
  const steps = checkSteps ? [] : source.split('\n').filter(line => line.startsWith('cerune '));
  const programs = [];
  let afterCommand = false;
  for (const [block, info, body] of source.matchAll(/^```([^\n]*)\n([\s\S]*?)^```$/gm)) {
    // Named files can be copied and run verbatim. Short fragments may have translated text.
    if (/^cerune title="[^"]+\.ceru"$/.test(info)) programs.push(block);
    if (!checkSteps) continue;
    // A command block can have several output excerpts separated by prose.
    // Standalone diagrams outside those steps can be translated.
    const language = info.split(' ')[0];
    const command = language === 'sh' || language === 'powershell';
    if (command || ['toml', 'json', 'sql'].includes(language)) steps.push(language + '\n' + body.replace(/^[ \t]*#.*\n/gm, ''));
    if (language === 'text' && afterCommand) {
      steps.push('text\n' + body);
      continue;
    }
    afterCommand = command;
  }
  return { steps: steps.join('\n'), programs };
}
if (!pages.has('index')) throw new Error('Missing home page');

const origin = 'https://cerune.hokutaka.dev';
const anchors = new Map();
const links = [];
const errors = [];
const lessonFiles = new Map();
for (const page of pages) {
  const pair = page.startsWith('en/') ? page.slice(3) : 'en/' + page;
  if (!pages.has(pair)) errors.push(`Missing translation for ${page}: ${pair}`);
  if (pages.has(pair) && !page.startsWith('en/')) {
    const chapter = /^(?:how|types|paradigms|syntax)\//.test(page);
    const checkSteps = chapter || page === 'reference/development' || page === 'examples/preview';
    const ja = examples(page, checkSteps);
    const en = examples(pair, checkSteps);
    if (ja.steps !== en.steps) errors.push(`Commands, settings or output differ between ${page} and ${pair}`);
    if (ja.programs.join('\n') !== en.programs.join('\n')) errors.push(`Named Cerune examples differ between ${page} and ${pair}`);
    if (page === 'reference/development') {
      const { helper, declarations, loop } = JSON.parse(readFileSync('src/components/review-profiles.json', 'utf8'));
      const initial = helper['either either'] + declarations['optional optional'] + loop['either either'];
      if (!ja.programs.includes('```cerune title="review.ceru"\n' + initial + '```')) {
        errors.push('review.ceru differs from the initial example in review-profiles.json');
      }
    }
    if (chapter) {
      for (const program of ja.programs) {
        const name = program.split('"')[1];
        const previous = lessonFiles.get(name);
        if (previous && previous.program !== program) {
          errors.push(`${name} differs between ${previous.page} and ${page}`);
        }
        lessonFiles.set(name, { page, program });
      }
    }
  }
  const route = '/' + page.replace(/(^|\/)index$/, '$1').replace(/([^/])$/, '$1/');
  const doc = parse(readFileSync('dist' + route + 'index.html', 'utf8'));
  const ids = new Set();
  anchors.set(route, ids);
  function visit(node) {
    for (const { name, value } of node.attrs ?? []) {
      if (name === 'id') ids.add(value);
      if (node.tagName === 'a' && name === 'href') {
        const url = new URL(value, origin + route);
        if (url.origin === origin) links.push({ route, url });
      }
    }
    node.childNodes?.forEach(visit);
  }
  visit(doc);
}

// Cerune-Lang/Cerune release run 49139198044, artifacts-dist-manifest.
const manifest = '/releases/v0.10.0/dist-manifest.json';
const data = readFileSync('dist' + manifest);
if (createHash('sha256').update(data).digest('hex') !== 'e2437c95f6b222f85323bd71a28fcd06fbec72098db5d9a70b4ec0cd6a287ffa') {
  throw new Error('Published compiler manifest differs from the v0.10.0 release artifact');
}

// The repository README links to lessons, but Astro does not render it.
const readme = readFileSync('README.md', 'utf8');
for (const [, href] of readme.matchAll(/\]\((https?:\/\/[^\s)]+)\)/g)) {
  const url = new URL(href);
  if (url.origin === origin) links.push({ route: 'README.md', url });
}

for (const { route, url } of links) {
  const path = decodeURIComponent(url.pathname);
  if (path === manifest && !url.hash) continue;
  const ids = anchors.get(path.endsWith('/') ? path : path + '/');
  if (!ids || (url.hash && !ids.has(decodeURIComponent(url.hash.slice(1))))) {
    errors.push(`${route} links to missing page or anchor ${path}${url.hash}`);
  }
}
if (errors.length) throw new Error(errors.join('\n'));
console.log(`Verified ${pages.size} pages and ${links.length} internal links`);
