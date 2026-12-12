import { readdirSync, readFileSync } from 'node:fs';
import { parse } from 'parse5';

// Compare sources first. Starlight can generate a fallback for a missing translation.
const pages = new Set(readdirSync('src/content/docs', { recursive: true })
  .filter(file => /\.mdx?$/.test(file))
  .map(file => file.replaceAll('\\', '/').replace(/\.mdx?$/, '')));
if (!pages.has('index')) throw new Error('Missing home page');

const origin = 'https://cerune.hokutaka.dev';
const anchors = new Map();
const links = [];
const errors = [];
for (const page of pages) {
  const pair = page.startsWith('en/') ? page.slice(3) : 'en/' + page;
  if (!pages.has(pair)) errors.push(`Missing translation for ${page}: ${pair}`);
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

for (const { route, url } of links) {
  const path = decodeURIComponent(url.pathname);
  const ids = anchors.get(path.endsWith('/') ? path : path + '/');
  if (!ids || (url.hash && !ids.has(decodeURIComponent(url.hash.slice(1))))) {
    errors.push(`${route} links to missing page or anchor ${path}${url.hash}`);
  }
}
if (errors.length) throw new Error(errors.join('\n'));
console.log(`Verified ${pages.size} pages and ${links.length} internal links`);
