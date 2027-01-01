import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const [, , binary, sourceDir] = process.argv;
if (!binary || process.argv.length > 4) throw new Error('Usage: node scripts/check-parcels.mjs <cerune> [<cerune-source-dir>]');
const cli = resolve(binary);
const routes = [['run'], ['run-mir'], ['run-mir', '--ssa'], ['run-vm']];
const table = new URL('../src/components/parcel-limits.json', import.meta.url);
const { lines, runs } = JSON.parse(readFileSync(table, 'utf8'));
const transform = 'std:collections::transform';

function example(locale) {
  const url = new URL(`../src/content/docs/${locale}paradigms/compare.mdx`, import.meta.url);
  const page = readFileSync(url, 'utf8').replaceAll('\r\n', '\n');
  const blocks = [...page.matchAll(/^```([^\n]*)\n([\s\S]*?)^```$/gm)];
  const filters = blocks.filter(([, info]) => info === 'cerune title="parcel_types.ceru"');
  assert.equal(filters.length, 1, url.pathname);
  const command = tail => blocks.findIndex(([, info, text]) =>
    info === 'sh' && text === `cargo run --locked --bin cerune -- run-vm ${tail}\n`);
  const index = command('examples/parcel_columns.ceru --array-heap-limit 40');
  assert.ok(index >= 0, url.pathname);
  assert.equal(blocks[index + 1]?.[1], 'text', url.pathname);
  assert.ok(command('parcel_value.ceru --array-heap-limit 56') >= 0, url.pathname);
  return { filter: filters[0][2], columns: blocks[index + 1][2] };
}

const { filter, columns } = example('');
assert.deepEqual(example('en/'), { filter, columns });
assert.deepEqual(runs.map(r => r.from), [0, 8, 24, 48]);
assert.deepEqual(runs.map(r => r.filled), [0, 1, 3, 6]);
const cwd = mkdtempSync(join(tmpdir(), 'cerune-parcels-'));

function run(args) {
  const { status, stdout, stderr, error } = spawnSync(cli, args, {
    cwd, encoding: 'utf8', windowsHide: true, timeout: 15_000,
  });
  if (error) throw error;
  return { status, stdout, stderr };
}

function sources(file, text) {
  writeFileSync(join(cwd, file), text);
  const result = run(['emit-sources', file]);
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout).files;
}

function argsFor([command, ...flags], file, limit) {
  return [command, file, ...flags, '--array-heap-limit', String(limit), '--diagnostic-format', 'runtime-v1'];
}

// Resolve byte offsets against the exact standard module embedded in this compiler.
function checkStop(result, files, name, expression, label) {
  assert.equal(result.status, 1, label);
  const match = /code=allocation-limit-exceeded\b.* file=(\d+) bytes=(\d+)\.\.(\d+)/.exec(result.stderr);
  assert.ok(match, label + ' ' + result.stderr);
  const [id, start, end] = match.slice(1).map(Number);
  const file = files.find(f => f.id === id);
  assert.equal(file?.name, name, label);
  const bytes = Buffer.from(file.text);
  assert.equal(bytes.toString('utf8', start, end), expression, label);
  const line = bytes.toString('utf8', 0, start).split('\n').length;
  return { line, statement: file.text.split('\n')[line - 1].trim() };
}

function traceCalls(args, expected) {
  const log = join(cwd, 'calls.jsonl');
  assert.deepEqual(run([...args, '--trace', log]), expected, args.join(' ') + ' with trace');
  const events = readFileSync(log, 'utf8').trimEnd().split('\n').map(line => JSON.parse(line));
  rmSync(log);
  return events.filter(event => event.event === 'call').map(event => event.function);
}

function checkFilter(route, files, limit) {
  const row = runs.findLast(r => r.from <= limit);
  const args = argsFor(route, 'parcel_types.ceru', limit);
  const label = args.join(' ');
  const plain = run(args);
  assert.equal(plain.stdout, row.stdout, label);
  if (row.stop) {
    const expression = row.stop === 'array_reserve' ? 'array_reserve(results, used + extra)' : 'results';
    const { line, statement } = checkStop(plain, files, transform, expression, label);
    assert.equal(line, lines[row.stop], label);
    assert.equal(statement, row.stop === 'return results' ? 'return results;' : expression + ';', label);
  } else {
    assert.equal(plain.status, 0, label);
    assert.equal(plain.stderr, '', label);
  }

  // Sample each state with observation enabled as well.
  if (limit !== row.from) return;
  const calls = traceCalls(args, plain);
  const split = calls.findIndex(fn => fn.endsWith('_filter'));
  assert.ok(split > 0, label);
  const predicates = names => names.filter(fn => fn.endsWith('_$closure_0')).length;
  assert.equal(predicates(calls.slice(0, split)), 5, label);
  assert.equal(predicates(calls.slice(split + 1)), row.checks, label);
}

function checkFolds() {
  const input = readFileSync(join(sourceDir, 'examples/parcel_columns.ceru'), 'utf8').replaceAll('\r\n', '\n');
  const byValue = input.replace('fold_rows', 'fold').replace('borrow batch: Batch', 'batch: Batch');
  for (const [file, text, limit, name, expression] of [
    ['parcel_columns.ceru', input, 40, 'parcel_columns.ceru', 'array_copy([250, 250])'],
    ['parcel_value.ceru', byValue, 56, transform, 'items[index]'],
  ]) {
    const files = sources(file, text);
    for (const route of routes) {
      const low = argsFor(route, file, limit - 1);
      const stop = run(low);
      assert.equal(stop.stdout, '', low.join(' '));
      checkStop(stop, files, name, expression, low.join(' '));

      const args = argsFor(route, file, limit);
      const calls = traceCalls(args, { status: 0, stdout: columns, stderr: '' });
      assert.equal(calls.filter(fn => fn.endsWith('_weigh_batch')).length, 3, args.join(' '));
      const pairs = calls.map(fn => fn.match(/_(try_zip_fold|weigh_group)$/)?.[1]).filter(Boolean);
      // The second zip has unequal lengths and returns before the first step.
      assert.deepEqual(pairs, ['try_zip_fold', 'weigh_group', 'weigh_group', 'weigh_group', 'try_zip_fold'], args.join(' '));
    }
  }

  // Make evaluation of the initial value visible on the unequal-length call.
  const marked = input
    .replace('fn weigh_group', 'fn mark(n: i64) -> i64 { print(n); return n; }\nfn weigh_group')
    .replace('weights[0 .. 2], crate_grams', 'weights[0 .. 2], mark(crate_grams)');
  writeFileSync(join(cwd, 'marked.ceru'), marked);
  const stdout = columns.replace('Err{', '100\nErr{');
  assert.notEqual(stdout, columns);
  for (const route of routes) {
    const args = argsFor(route, 'marked.ceru', 40);
    assert.deepEqual(run(args), { status: 0, stdout, stderr: '' }, args.join(' '));
  }
}

try {
  const files = sources('parcel_types.ceru', filter);
  for (const route of routes) {
    for (let limit = 0; limit <= 48; limit++) checkFilter(route, files, limit);
  }
  if (sourceDir) checkFolds();
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
console.log('Verified 49 array limits on four routes and the predicate calls in all four diagram states.');
if (sourceDir) console.log('Verified borrowed and by-value rows at 39, 40, 55 and 56 bytes, equal columns and a length mismatch on four routes.');
