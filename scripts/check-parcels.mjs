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
const checkFile = 'parcel_check.ceru';

function example(locale) {
  const url = new URL(`../src/content/docs/${locale}paradigms/compare.mdx`, import.meta.url);
  const page = readFileSync(url, 'utf8').replaceAll('\r\n', '\n');
  const blocks = [...page.matchAll(/^```([^\n]*)\n([\s\S]*?)^```$/gm)];
  function listing(file) {
    const matches = blocks.filter(([, info]) => info === `cerune title="${file}"`);
    assert.equal(matches.length, 1, `Expected one ${file} in ${url.pathname}`);
    return matches[0];
  }
  const checked = listing(checkFile);
  const command = tail => blocks.findIndex(([, info, text]) =>
    info === 'sh' && text === `cargo run --locked --bin cerune -- run-vm ${tail}\n`);
  const checkCommand = command(`${checkFile} --array-heap-limit 0`);
  assert.equal(checkCommand, blocks.indexOf(checked) + 1, `Expected command after ${checkFile} in ${url.pathname}`);
  const output = blocks[checkCommand + 1];
  assert.equal(output?.[1], 'text', `Expected output after the command in ${url.pathname}`);
  function outputAfter(tail) {
    const index = command(tail);
    assert.ok(index >= 0, `Expected ${tail} in ${url.pathname}`);
    assert.equal(blocks[index + 1]?.[1], 'text', url.pathname);
    return blocks[index + 1][2];
  }
  assert.ok(command('parcel_value.ceru --array-heap-limit 56') >= 0, url.pathname);
  assert.ok(command('parcel_weights_value.ceru --array-heap-limit 120') >= 0, url.pathname);
  return {
    filter: listing('parcel_types.ceru')[2],
    columns: outputAfter('examples/parcel_columns.ceru --array-heap-limit 40'),
    weights: outputAfter('examples/parcel_weights.ceru --array-heap-limit 112'),
    checked: { source: checked[2], stdout: output[2] },
  };
}

const examples = example('');
assert.deepEqual(example('en/'), examples, 'The parcel examples differ between Japanese and English');
const { filter, columns, weights, checked } = examples;
assert.equal(weights, '1650\n[500, 550, 500]\n1650\n', 'parcel_weights.ceru');
assert.equal(checked.stdout, '500\n550\n-20\nErr{error: -20}\nOk{value: 100}\n', checkFile);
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

function fromCheckout(path) {
  return readFileSync(join(sourceDir, path), 'utf8').replaceAll('\r\n', '\n');
}

function checkFolds() {
  const input = fromCheckout('examples/parcel_columns.ceru');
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

function checkMappedWeights() {
  const input = fromCheckout('examples/parcel_weights.ceru');
  const byValue = input.replace('map_rows(', 'map(').replace('borrow parcel: Parcel', 'parcel: Parcel');
  for (const [file, text, limit, expression, visits] of [
    ['parcel_weights.ceru', input, 112, 'results', 3],
    ['parcel_weights_value.ceru', byValue, 120, 'items[index]', 1],
  ]) {
    const files = sources(file, text);
    for (const route of routes) {
      // The input takes 64 bytes. Both maps reserve 24 more before the first call.
      for (const [bytes, site, count] of [[87, 'array_reserve(results, size)', 0], [limit - 1, expression, visits]]) {
        const args = argsFor(route, file, bytes);
        const label = args.join(' ');
        const stop = run(args);
        assert.equal(stop.stdout, '1650\n', label);
        checkStop(stop, files, transform, site, label);
        const calls = traceCalls(args, stop);
        assert.equal(calls.filter(fn => fn.endsWith('_weigh')).length, count, label);
      }

      const args = argsFor(route, file, limit);
      const calls = traceCalls(args, { status: 0, stdout: weights, stderr: '' });
      const steps = calls.map(fn => fn.match(/_(weigh|add)$/)?.[1]).filter(Boolean);
      assert.deepEqual(steps, ['weigh', 'weigh', 'weigh', 'add', 'add', 'add'], args.join(' '));
    }
  }
}

function checkTryFoldExamples() {
  const shape = 'shape_product.ceru';
  const chain = 'layer_chain.ceru';
  writeFileSync(join(cwd, shape), fromCheckout(`examples/${shape}`));
  const files = sources(chain, fromCheckout(`examples/${chain}`));
  const counts = fromCheckout('tests/fixtures/dynamic-arrays/shape-product.stdout');
  const connections = fromCheckout('tests/fixtures/dynamic-arrays/layer-chain.stdout');
  for (const route of routes) {
    const shapeArgs = argsFor(route, shape, 0);
    const calls = traceCalls(shapeArgs, { status: 0, stdout: counts, stderr: '' });
    // Count inspected axes and multiplications for each call to element_count.
    const visits = [];
    for (const name of calls) {
      if (name.endsWith('_element_count')) visits.push([0, 0]);
      if (name.endsWith('_inspect')) visits.at(-1)[0]++;
      if (name.endsWith('_multiply')) visits.at(-1)[1]++;
    }
    assert.deepEqual(visits, [[2, 2], [0, 0], [3, 0], [4, 0], [4, 3]], shapeArgs.join(' '));

    // Borrowed layers use all 216 bytes for the 27 input parameters.
    const args = argsFor(route, chain, 216);
    const layers = traceCalls(args, { status: 0, stdout: connections, stderr: '' });
    assert.equal(layers.filter(fn => fn.endsWith('_connect')).length, 4, args.join(' '));
    const low = argsFor(route, chain, 215);
    const stop = run(low);
    assert.equal(stop.stdout, '', low.join(' '));
    checkStop(stop, files, chain, 'array_repeat::<f64>(0.0, 3 * 1 + 1)', low.join(' '));
  }
}

function checkParcelTotals() {
  const corrected = checked.source.replace('-20', '20');
  assert.notEqual(corrected, checked.source, checkFile);
  for (const [source, stdout, visits] of [
    [checked.source, checked.stdout, 3],
    [corrected, '500\n550\n20\n480\nOk{value: 1650}\nOk{value: 100}\n', 4],
  ]) {
    writeFileSync(join(cwd, checkFile), source);
    for (const route of routes) {
      const args = argsFor(route, checkFile, 0);
      const expected = { status: 0, stdout, stderr: '' };
      assert.deepEqual(run(args), expected, args.join(' '));
      const calls = traceCalls(args, expected);
      assert.equal(calls.filter(fn => fn.endsWith('_try_fold')).length, 2, args.join(' '));
      assert.equal(calls.filter(fn => fn.endsWith('_add_mass')).length, visits, args.join(' '));
    }
  }
}

try {
  checkParcelTotals();
  const files = sources('parcel_types.ceru', filter);
  for (const route of routes) {
    for (let limit = 0; limit <= 48; limit++) checkFilter(route, files, limit);
  }
  if (sourceDir) {
    checkFolds();
    checkMappedWeights();
    checkTryFoldExamples();
  }
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
console.log('Verified 49 array limits on four routes and the predicate calls in all four diagram states.');
console.log('Verified the first error, corrected weight and empty slice in parcel_check.ceru on four routes.');
if (sourceDir) {
  console.log('Verified borrowed and by-value rows at 39, 40, 55 and 56 bytes, equal columns and a length mismatch on four routes.');
  console.log('Verified parcel_weights.ceru by borrow and by value at 87, 111, 112, 119 and 120 bytes on four routes.');
  console.log('Verified shape_product.ceru at 0 bytes and layer_chain.ceru at 215 and 216 bytes on four routes.');
}
