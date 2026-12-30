import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { scalarOffsets, shopName } from '../src/components/scalar-offsets.mjs';

const [, , binary, mode] = process.argv;
if (!binary || binary === '--write' || (mode !== undefined && mode !== '--write') || process.argv.length > 4) {
  throw new Error('Usage: node scripts/check-profiles.mjs <cerune> [--write]');
}
const cli = resolve(binary);
const output = new URL('../src/components/review-profiles.json', import.meta.url);
const manifest = 'review-project/Cerune.toml';
const access = ['--manifest', manifest, '--allow-read', 'review-project'];
const fmt = ['project', 'fmt', 'src/main.ceru', ...access];
const save = [...fmt, '--write'];
const check = ['project', 'check', ...access];
const runReview = ['project', 'run', 'review', ...access];
const expected = '(3, 1)\nreview\n';

function example(locale) {
  const page = new URL(`../src/content/docs/${locale}reference/development.mdx`, import.meta.url);
  const text = readFileSync(page, 'utf8').replaceAll('\r\n', '\n');
  const blocks = [...text.matchAll(/^```([^\n]*)\n([\s\S]*?)^```$/gm)];
  function block(title) {
    const matches = blocks.filter(([, info]) => info === title);
    assert.equal(matches.length, 1, `Expected one ${title} in ${page.pathname}`);
    return matches[0][2];
  }
  const commands = [save, check, runReview].map(args => 'cargo run --locked --bin cerune -- ' + args.join(' ') + '\n');
  assert.ok(blocks.some(([, info, body]) => info === 'sh' && body === commands.join('')), page.pathname);
  const scalar = block('cerune title="scalar_positions.ceru"');
  const index = blocks.findIndex(([, , body]) => body === scalar);
  assert.equal(blocks[index + 1]?.[2], 'cargo run --locked --bin cerune -- run scalar_positions.ceru\n', page.pathname);
  assert.equal(blocks[index + 2]?.[1], 'text', page.pathname);
  return {
    source: block('cerune title="review.ceru"'),
    toml: block(`toml title="${manifest}"`),
    scalar, scalarOutput: blocks[index + 2][2],
  };
}

const examples = example('');
assert.deepEqual(example('en/'), examples, 'The development examples differ between Japanese and English');
const { source, toml, scalar, scalarOutput } = examples;
assert.match(toml, /^\[syntax\]$/m);
const base = toml.slice(0, toml.indexOf('[syntax]'));
const words = ['optional', 'required', 'forbidden'];
const flags = { optional: 'preserve', required: 'show', forbidden: 'hide', either: 'preserve' };
const profiles = { declarations: {}, loop: {} };
const work = mkdtempSync(join(tmpdir(), 'cerune-review-'));
const run = (...args) => execFileSync(cli, args, { cwd: work, encoding: 'utf8' });
const entry = join(work, 'review-project/src/main.ceru');
const options = settings => Object.entries(settings).flatMap(([key, value]) => [`--${key}`, flags[value] ?? value]);
const syntax = settings => '[syntax]\n' + Object.entries(settings).map(([key, value]) => `${key} = "${value}"\n`).join('');

function checkScalars() {
  // Run the listing and probe its own label in one process.
  const input = `${scalar}
print(label);
for (mut i: i64 = -1; i <= byte_len(label) + 1; i = i + 1) {
    print(s::next(label, i));
}
`;
  const text = execFileSync(cli, ['run', '--source-stdin'], { cwd: work, input, encoding: 'utf8' });
  const prefix = scalarOutput + shopName + '\n';
  assert.equal(text.slice(0, prefix.length), prefix, 'scalar_positions.ceru output or shop name differs');
  const reads = text.slice(prefix.length).trimEnd().split('\n');
  assert.equal(reads.length, 19, 'Expected offsets -1 through 17');
  const actual = reads.map((line, i) => {
    const result = line.replace(/\{\}$/, '').replace(
      /^Value\{scalar: \{value: (\d+), start: (\d+), end: (\d+)\}\}$/,
      (_, code, start, end) => `Value · U+${Number(code).toString(16).toUpperCase().padStart(4, '0')} · ${start}..${end}`,
    );
    return { offset: i - 1, result };
  });
  assert.deepEqual(scalarOffsets().flatMap(group => group.bytes), actual, 'ScalarReader differs from s::next');
}

function checkProfile(prefix, infer, blocks, conditions) {
  const settings = { let: prefix, infer, blocks, conditions };
  const rules = syntax(settings);
  writeFileSync(join(work, manifest), base + rules);
  writeFileSync(entry, source);
  const text = run('fmt', entry, ...options(settings));
  assert.equal(run(...fmt), text, rules);
  const start = text.indexOf('\nwhile ') + 1;
  assert.ok(start > 0 && text.endsWith('\n'), rules);
  const declarations = profiles.declarations[`${prefix} ${infer}`] ??= text.slice(0, start);
  const loop = profiles.loop[`${blocks} ${conditions}`] ??= text.slice(start);
  assert.equal(declarations + loop, text, rules);

  // The standalone example uses top-level statements.
  writeFileSync(entry, text);
  run('fmt', entry, ...options(settings), '--check');
  assert.equal(run('run', entry), expected, rules);
}

function checkProject() {
  writeFileSync(entry, `fn main() -> void {\n${source}}\n`);
  const two = { blocks: 'indent', conditions: 'parenthesized' };
  const four = { let: 'required', infer: 'required', blocks: 'braces', conditions: 'bare' };
  // Keep the saved source when switching to the four settings in the exercise.
  for (const [settings, file] of [[two, toml], [four, base + syntax(four)]]) {
    writeFileSync(join(work, manifest), file);
    const formatted = run('fmt', entry, ...options(settings));
    run(...save);
    assert.equal(readFileSync(entry, 'utf8'), formatted, file);
    run(...check);
    assert.equal(run(...runReview), expected, file);
  }
}

try {
  checkScalars();
  mkdirSync(join(work, 'review-project/src'), { recursive: true });
  checkProject();
  for (const prefix of words) for (const infer of words) {
    for (const blocks of ['either', 'braces', 'indent']) {
      for (const conditions of ['either', 'parenthesized', 'bare']) {
        checkProfile(prefix, infer, blocks, conditions);
      }
    }
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}

if (mode === '--write') writeFileSync(output, JSON.stringify(profiles, null, 2) + '\n');
else assert.deepEqual(profiles, JSON.parse(readFileSync(output, 'utf8')), 'Run with --write to update review-profiles.json');
console.log('Verified all 81 syntax profiles, both review project configurations and scalar offsets -1 through 17');
