import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { parse } from 'parse5';

// Compare sources first. Starlight can generate a fallback for a missing translation.
const sources = new Map(readdirSync('src/content/docs', { recursive: true })
  .filter(file => /\.mdx?$/.test(file))
  .map(file => [file.replaceAll('\\', '/').replace(/\.mdx?$/, ''), file]));
const pages = new Set(sources.keys());
function examples(page) {
  const source = readFileSync('src/content/docs/' + sources.get(page), 'utf8').replaceAll('\r\n', '\n');
  const commands = source.split('\n').filter(line => line.startsWith('cerune ')).join('\n');
  // Named files can be copied and run verbatim. Short fragments may have translated text.
  const programs = source.match(/^```cerune title="[^"\n]+\.ceru"\n[\s\S]*?^```$/gm) ?? [];
  return { commands, programs: programs.join('\n') };
}
if (!pages.has('index')) throw new Error('Missing home page');

const origin = 'https://cerune.hokutaka.dev';
const anchors = new Map();
const links = [];
const errors = [];
for (const page of pages) {
  const pair = page.startsWith('en/') ? page.slice(3) : 'en/' + page;
  if (!pages.has(pair)) errors.push(`Missing translation for ${page}: ${pair}`);
  if (pages.has(pair) && !page.startsWith('en/')) {
    const ja = examples(page);
    const en = examples(pair);
    if (ja.commands !== en.commands) errors.push(`Cerune commands differ between ${page} and ${pair}`);
    if (ja.programs !== en.programs) errors.push(`Named Cerune examples differ between ${page} and ${pair}`);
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
