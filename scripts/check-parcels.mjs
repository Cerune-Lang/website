import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const [, , binary] = process.argv;
if (process.argv.length !== 3) throw new Error('Usage: node scripts/check-parcels.mjs <cerune>');
const cli = resolve(binary);
const routes = [['run'], ['run-mir'], ['run-mir', '--ssa'], ['run-vm']];
const table = new URL('../src/components/parcel-limits.json', import.meta.url);
const runs = JSON.parse(readFileSync(table, 'utf8'));

function example(locale) {
  const url = new URL(`../src/content/docs/${locale}paradigms/compare.mdx`, import.meta.url);
  const page = readFileSync(url, 'utf8').replaceAll('\r\n', '\n');
  const blocks = [...page.matchAll(/^```cerune title="parcel_types\.ceru"\n([\s\S]+?)^```$/gm)];
  assert.equal(blocks.length, 1, url.pathname);
  return blocks[0][1];
}

const input = example('');
assert.equal(example('en/'), input);
assert.deepEqual(runs.map(r => r.from), [0, 8, 24, 48]);
assert.deepEqual(runs.map(r => r.filled), [0, 1, 3, 6]);
const locations = { array_reserve: [33, 17], 'return results': [38, 12] };
const cwd = mkdtempSync(join(tmpdir(), 'cerune-parcels-'));

function run(args) {
  const { status, stdout, stderr, error } = spawnSync(cli, args, {
    cwd, input, encoding: 'utf8', windowsHide: true, timeout: 15_000,
  });
  if (error) throw error;
  return { status, stdout, stderr };
}

function check([command, ...flags], limit) {
  const row = runs.findLast(r => r.from <= limit);
  const args = [command, '--source-stdin', ...flags, '--array-heap-limit', String(limit)];
  const label = args.join(' ');
  const plain = run(args);
  assert.equal(plain.status, row.stop ? 1 : 0, label);
  assert.equal(plain.stdout, row.stdout, label);
  if (row.stop) {
    const [line, column] = locations[row.stop];
    assert.equal(row.line, line);
    assert.match(plain.stderr, /allocation-limit-exceeded/, label);
    assert.ok(plain.stderr.includes(`std:collections::transform:${line}:${column} `), label);
  } else {
    assert.equal(plain.stderr, '', label);
  }

  // Sample each state with observation enabled as well.
  if (limit !== row.from) return;
  const log = join(cwd, 'calls.jsonl');
  assert.deepEqual(run([...args, '--trace', log]), plain, label + ' with trace');
  const events = readFileSync(log, 'utf8').trimEnd().split('\n').map(line => JSON.parse(line));
  rmSync(log);
  const calls = events.filter(event => event.event === 'call').map(event => event.function);
  const split = calls.findIndex(fn => fn.endsWith('_filter'));
  assert.ok(split > 0, label);
  const predicates = names => names.filter(fn => fn.endsWith('_$closure_0')).length;
  assert.equal(predicates(calls.slice(0, split)), 5, label);
  assert.equal(predicates(calls.slice(split + 1)), row.checks, label);
}

try {
  for (const route of routes) {
    for (let limit = 0; limit <= 48; limit++) check(route, limit);
  }
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
console.log('Verified 49 array limits on four routes and the predicate calls in all four diagram states.');
