import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const [, , binary] = process.argv;
if (!binary || binary.startsWith('-') || process.argv.length !== 3) {
  throw new Error('Usage: node scripts/check-lessons.mjs <cerune>');
}
const cli = resolve(binary);

function examples(locale) {
  const dir = new URL(`../src/content/docs/${locale}how/`, import.meta.url);
  const programs = new Map();
  for (const page of readdirSync(dir).filter(name => /\.mdx?$/.test(name))) {
    const text = readFileSync(new URL(page, dir), 'utf8').replaceAll('\r\n', '\n');
    for (const [, info, source] of text.matchAll(/^```([^\n]*)\n([\s\S]*?)^```$/gm)) {
      const name = /^cerune title="([^"]+\.ceru)"$/.exec(info)?.[1];
      if (!name) continue;
      if (programs.has(name)) assert.equal(source, programs.get(name), `${name} differs in ${locale}how/${page}`);
      programs.set(name, source);
    }
  }
  return programs;
}

const programs = examples('');
assert.deepEqual(examples('en/'), programs, 'Japanese and English lesson programs differ');

// Only the cases below run. Markdown supplies source text, never commands or paths.
const routes = [['run'], ['run-mir'], ['run-mir', '--ssa'], ['run-vm']];
const order = ['--', 'tea', 'milk', 'bread', 'rice'];
const receipt = [
  { event: 'call', function: 'module_2_arg_count', node: 22, file: 1, start: 98, end: 114 },
  { event: 'return', function: 'module_2_arg_count', node: 6, file: 2, start: 164, end: 192 },
  { event: 'call', function: 'module_1_price', node: 29, file: 1, start: 166, end: 178 },
  { event: 'return', function: 'module_1_price', node: 0, file: 1, start: 60, end: 81 },
];
const cases = [
  { name: 'price.ceru', stdout: '14\n', trace: [
    { event: 'call', function: 'price', node: 7, file: 0, start: 65, end: 73 },
    { event: 'return', function: 'price', node: 0, file: 0, start: 34, end: 55 },
  ] },
  { name: 'cart.ceru', stdout: '11\n14\n' },
  { name: 'order.ceru', stdout: '2\n4\n3\n14\nfalse\n' },
  { name: 'discount.ceru', stdout: '14\n12\n' },
  { name: 'fold.ceru', stdout: '14\n', fold: true },
  {
    name: 'fail.ceru', stdout: '', fold: true,
    trace: [{ event: 'call', function: 'price', node: 9, file: 0, start: 71, end: 79 }],
    stop: { code: 'division-by-zero', node: 5, file: 0, start: 53, end: 60 },
  },
  { name: 'receipt.ceru', stdout: '4\n14\n', args: ['--array-heap-limit', '16', ...order], trace: receipt },
  {
    name: 'receipt.ceru', stdout: '4\n', args: ['--array-heap-limit', '15', ...order], trace: receipt,
    stop: { code: 'allocation-limit-exceeded', node: 118, file: 1, start: 147, end: 180 },
  },
];

const work = mkdtempSync(join(tmpdir(), 'cerune-lessons-'));
const log = join(work, 'lesson.jsonl');
function run(args, input = '') {
  const result = spawnSync(cli, args, { cwd: work, input, encoding: 'utf8', timeout: 10000, windowsHide: true });
  if (result.error) throw result.error;
  const { status, stdout, stderr } = result;
  return { status, stdout, stderr };
}

function diagnostic({ code, node, file, start, end }) {
  const origin = file === 0 ? '' : ` file=${file}`;
  return `cerune: runtime-v1 code=${code} node=${node}${origin} bytes=${start}..${end}\n`;
}

function check({ name, stdout, args = [], stop, trace, fold }) {
  const source = programs.get(name);
  assert.ok(source, `Missing lesson program: ${name}`);
  const expected = { status: stop ? 1 : 0, stdout, stderr: stop ? diagnostic(stop) : '' };
  const options = stop ? ['--diagnostic-format', 'runtime-v1'] : [];
  for (const [command, ...flags] of routes) {
    const route = [command, '--source-stdin', ...flags, ...options];
    const label = [name, ...route, ...args].join(' ');
    const plain = run([...route, ...args], source);
    assert.deepEqual(plain, expected, label);
    if (!trace) continue;

    assert.deepEqual(run([...route, '--trace', log, ...args], source), plain, `${label} with tracing`);
    const actual = readFileSync(log, 'utf8').trimEnd().split('\n').map(line => JSON.parse(line));
    rmSync(log);
    const events = stop ? [...trace, { event: 'stop', ...stop }] : trace;
    assert.deepEqual(actual, [
      ...events.map((event, i) => ({ schema: 'trace-v1', seq: i + 1, ...event })),
      { schema: 'trace-v1', event: 'end', status: 'complete' },
    ], `${label} trace`);
  }
  if (fold) {
    const flags = ['run-mir', '--source-stdin', '--ssa', '--pass', 'ssa-const-fold-v1', ...options];
    assert.deepEqual(run(flags, source), expected, `${name} after constant folding`);
  }
}

try {
  assert.deepEqual(run(['--version']), { status: 0, stdout: 'cerune 0.13.0\n', stderr: '' });
  for (const lesson of cases) check(lesson);
  console.log(`Checked ${cases.length} lesson cases on ${routes.length} routes with Cerune v0.13.0`);
} finally {
  rmSync(log, { force: true });
  rmdirSync(work);
}
