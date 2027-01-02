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
const rowsFile = 'sum_rows.ceru';
const columnFile = 'column.ceru';
const findFile = 'find_parcel.ceru';
const searchFile = 'search_rows.ceru';
const recallFile = 'recall.ceru';
const countsFile = 'warehouse_counts.ceru';
const dequeFile = 'task_deque.ceru';
const visitedFile = 'visited.ceru';
const fileIds = 'file_ids.ceru';
const routes = [['run'], ['run-mir'], ['run-mir', '--ssa'], ['run-vm']];
const formatRows = ['fmt', rowsFile, '--blocks', 'braces'];
const cargo = args => 'cargo run --locked --bin cerune -- ' + args.join(' ') + '\n';

function readPage(locale, filename) {
  const page = new URL(`../src/content/docs/${locale}${filename}`, import.meta.url);
  const text = readFileSync(page, 'utf8').replaceAll('\r\n', '\n');
  const blocks = [...text.matchAll(/^```([^\n]*)\n([\s\S]*?)^```$/gm)];
  function block(title) {
    const matches = blocks.filter(([, info]) => info === title);
    assert.equal(matches.length, 1, `Expected one ${title} in ${page.pathname}`);
    return matches[0][2];
  }
  function listing(file) {
    const title = `cerune title="${file}"`;
    const source = block(title);
    const index = blocks.findIndex(([, info]) => info === title);
    assert.equal(blocks[index + 1]?.[1], 'sh', page.pathname);
    assert.equal(blocks[index + 1]?.[2], cargo(['run', file]), page.pathname);
    assert.equal(blocks[index + 2]?.[1], 'text', page.pathname);
    return { source, output: blocks[index + 2][2] };
  }
  return { page, blocks, block, listing };
}

function example(locale) {
  const { page, blocks, block, listing } = readPage(locale, 'reference/development.mdx');
  const collections = readPage(locale, 'reference/collections.md');
  for (const commands of [[save, check, runReview], [formatRows], [['emit-ir', columnFile]]]) {
    const commandText = commands.map(cargo).join('');
    assert.ok(blocks.some(([, info, body]) => info === 'sh' && body === commandText), page.pathname);
  }
  return {
    source: block('cerune title="review.ceru"'),
    toml: block(`toml title="${manifest}"`),
    scalar: listing('scalar_positions.ceru'),
    rows: listing(rowsFile),
    column: listing(columnFile),
    packing: listing('packing_weight.ceru'),
    stock: listing('stock.ceru'),
    deque: listing(dequeFile),
    keys: listing('keys.ceru'),
    findParcel: collections.listing(findFile),
    copyRow: collections.block('cerune title="find"'),
    searchRows: collections.listing(searchFile),
    recall: collections.listing(recallFile),
    counts: collections.listing(countsFile),
    visited: collections.listing(visitedFile),
    fileIds: collections.listing(fileIds),
    validation: block('cerune title="is_valid"'),
  };
}

const examples = example('');
assert.deepEqual(example('en/'), examples, 'The development examples differ between Japanese and English');
const { source, toml, scalar, rows, stock, validation } = examples;
assert.match(toml, /^\[syntax\]$/m);
const base = toml.slice(0, toml.indexOf('[syntax]'));
const words = ['optional', 'required', 'forbidden'];
const flags = { optional: 'preserve', required: 'show', forbidden: 'hide', either: 'preserve' };
const profiles = { helper: {}, declarations: {}, loop: {} };
const versions = new Set();
const work = mkdtempSync(join(tmpdir(), 'cerune-review-'));
const run = (...args) => execFileSync(cli, args, { cwd: work, encoding: 'utf8', stdio: 'pipe' });
const entry = join(work, 'review-project/src/main.ceru');
const options = settings => Object.entries(settings).flatMap(([key, value]) => [`--${key.replaceAll('_', '-')}`, flags[value] ?? value]);
const syntax = settings => '[syntax]\n' + Object.entries(settings).map(([key, value]) => `${key} = "${value}"\n`).join('');

function checkScalars() {
  // Run the listing and probe its own label in one process.
  const input = `${scalar.source}
print(label);
for (mut i: i64 = -1; i <= byte_len(label) + 1; i = i + 1) {
    print(s::next(label, i));
}
`;
  const text = execFileSync(cli, ['run', '--source-stdin'], { cwd: work, input, encoding: 'utf8' });
  const prefix = scalar.output + shopName + '\n';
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

function checkVariants(file, variants, extra = []) {
  for (const [program, output] of variants) {
    writeFileSync(join(work, file), program);
    for (const [command, ...flags] of routes) {
      assert.equal(run(command, file, ...flags, ...extra), output, `${file} ${command} ${flags.join(' ')}\n${program}`);
    }
  }
}

function checkColumn() {
  const { source, output } = examples.column;
  const selection = /\bfn\s+column::<\s*(u8)\s*,\s*(\d+)\s*>/d;
  const original = source.match(selection);
  assert.equal(original?.[2], '4', 'Expected a four-column function value');
  // Change only the saved function. The direct call still uses four columns.
  const [start, end] = original.indices[2];
  const edited = source.slice(0, start) + '3' + source.slice(end);
  for (const [program, expected] of [[source, output], [edited, '2\n0\n2\n']]) {
    checkVariants(columnFile, [[program, expected]]);
    const value = program.match(selection);
    const call = program.match(/\bcolumn::<\s*u8\s*,\s*4\s*>\s*\(\s*6u8\s*\)/d);
    assert.ok(call, 'Missing direct call to column::<u8, 4>');
    const sections = run('emit-ir', columnFile).split(/^;\s*instantiate\s+/m);
    function checkSpan(width, label, [first, last]) {
      const name = `column::<u8, ${width}>`;
      const section = sections.find(part => part.startsWith(name));
      assert.ok(section, `Missing specialization ${name}`);
      const line = section.split('\n').find(row => row.replace(/^;\s*/, '').startsWith(label + ' '));
      // Source offsets in the IR count bytes, while JS match indices count UTF-16 units.
      const from = Buffer.byteLength(program.slice(0, first));
      const to = Buffer.byteLength(program.slice(0, last));
      assert.ok(line?.includes(`bytes=${from}..${to}]`), `${name} ${label} at ${from}..${to}`);
    }
    checkSpan(value[2], 'function value', value.indices[0]);
    checkSpan(value[2], 'specified u8', value.indices[1]);
    checkSpan(value[2], `specified ${value[2]}`, value.indices[2]);
    checkSpan('4', 'call', call.indices[0]);
  }
}

function checkBorrowedCalls() {
  const file = 'packing_weight.ceru';
  const { source, output } = examples.packing;
  const edited = source.replace('weights[1 .. 3]', 'weights[0 .. 2]');
  assert.notEqual(edited, source, 'Missing range in the parcel example');
  // The three input weights fill the entire array heap.
  checkVariants(file, [[source, output], [edited, '1000\n500\n']], ['--array-heap-limit', '24']);

  const missing = source.replace('invoke(calculate, borrow item, 100)', 'invoke(calculate, item, 100)');
  assert.notEqual(missing, source, 'Missing call to calculate');
  checkDiagnostic(file, missing, 'item, 100', 'requires an explicit borrow');
}

function checkRowLoans() {
  const { source, output } = examples.findParcel;
  const absent = source.replace('>= 3', '>= 4');
  const slice = source
    .replace('borrow parcel: Parcel', 'borrow part: [Parcel]')
    .replace('parcel.weights', 'part[0].weights')
    .replace('fn(borrow T)', 'fn(borrow [T])')
    .replace('borrow rows[i]', 'borrow rows[i .. i + 1]');
  const copy = source.replace('if invoke(test, borrow rows[i]) { return i; }',
    examples.copyRow.trimEnd().replaceAll('\n', '\n        '));
  const { searchRows: search, recall } = examples;
  const noMatch = recall.source.replace('[110, 305]', '[501, 502]');
  const byValue = recall.source
    .replace('borrow recall: Recall', 'recall: Recall')
    .replaceAll('_with(borrow parcels, borrow recall,', '_by(borrow parcels, recall,');
  const limit = n => ['--array-heap-limit', String(n)];
  for (const edited of [slice, copy]) assert.notEqual(edited, source, findFile);
  assert.equal(output, '1\n');
  assert.equal(search.output, 'Some{value: 1}\nSome{value: 0}\nSome{value: 1}\nNone{}\n');
  checkVariants(findFile, [[source, output], [absent, '-1\n'], [slice, output]], limit(32));
  checkVariants(findFile, [[copy, output]], limit(56));
  checkVariants(searchFile, [[search.source, search.output]], limit(32));
  assert.equal(recall.output, 'Some{value: 1}\nSome{value: 2}\n');
  checkVariants(recallFile, [[recall.source, recall.output], [noMatch, 'None{}\nNone{}\n']], limit(56));
  checkVariants(recallFile, [[byValue, recall.output]], limit(88));
  // At 87 bytes the predicate cannot receive its own copy of the two recalled codes.
  for (const [command, ...flags] of routes) {
    assert.throws(() => run(command, recallFile, ...flags, ...limit(87)), error =>
      error.status === 1 && error.stdout === '' &&
      /allocation-limit-exceeded.*std:collections::search:/.test(error.stderr));
  }

  // One byte below the minimum, compare both the failing expression and its node.
  const weights = 'array_copy([300, 200, 400])';
  for (const [file, program, site, bytes] of [
    [findFile, source, weights, 31],
    [findFile, copy, 'rows[i]', 55],
    [searchFile, search.source, weights, 31],
    [recallFile, recall.source, 'array_copy([110, 305])', 55],
  ]) {
    const index = program.indexOf(site);
    assert.ok(index >= 0, `Missing ${site} in ${file}`);
    const start = Buffer.byteLength(program.slice(0, index));
    const span = `${start}..${start + Buffer.byteLength(site)}`;
    // Importing the search module gives the entry source an explicit file ID.
    const location = (file === findFile ? '' : ' file=1') + ` bytes=${span}`;
    writeFileSync(join(work, file), program);
    let first;
    for (const [command, ...flags] of routes) {
      assert.throws(() => run(command, file, ...flags, ...limit(bytes), '--diagnostic-format', 'runtime-v1'), error => {
        const diagnostic = error.stderr.trimEnd();
        first ??= diagnostic;
        return error.status === 1 && error.stdout === '' && diagnostic === first &&
          /^cerune: runtime-v1 code=allocation-limit-exceeded node=\d+$/.test(diagnostic.slice(0, -location.length)) &&
          diagnostic.endsWith(location);
      });
    }
  }
}

function checkStock() {
  const edited = stock.source.replace('[2, -2]', '[2, -1]');
  const changed = stock.output.replaceAll('(2, 0)', '(2, 1)');
  assert.notEqual(edited, stock.source, 'Missing stock movement to edit');
  assert.notEqual(changed, stock.output, 'Missing net change in stock output');
  const file = 'stock.ceru';
  checkVariants(file, [
    [stock.source, stock.output],
    [edited, changed],
    [stock.source + validation, stock.output + '[12, 12]\nfalse\ntrue\n'],
  ]);

  writeFileSync(join(work, file), stock.source);
  for (const [command, ...flags] of routes) {
    assert.throws(() => run(command, file, ...flags, '--array-heap-limit', '0'), error =>
      error.status === 1 && error.stdout === '' &&
      /allocation-limit-exceeded.*std:collections::map:/.test(error.stderr));
  }
}

function checkDiagnostic(file, program, site, message) {
  const offset = program.lastIndexOf(site);
  assert.ok(offset >= 0, `Missing ${site} in ${file}`);
  const lines = program.slice(0, offset).split('\n');
  const location = `${lines.length}:${lines.at(-1).length + 1}`;
  writeFileSync(join(work, file), program);
  for (const [command, ...flags] of routes) {
    assert.throws(() => run(command, file, ...flags), error =>
      error.status === 1 && error.stdout === '' &&
      error.stderr.includes(message) &&
      (error.stderr.includes(`${file}:${location}`) || error.stderr.trimEnd().endsWith(` at ${location}`)));
  }
}

function checkKeys() {
  const file = 'keys.ceru';
  const { source, output } = examples.keys;
  checkVariants(file, [[source, output]]);
  // The predicate works for get_by, but binary search also needs direction.
  const bad = source.replace('fn compare));', 'fn named));');
  checkDiagnostic(file, bad, 'fn named',
    'argument `compare` expects fn(Symbol, string) -> i64, found fn(Symbol, string) -> bool');
}

function checkDeque() {
  const { source, output } = examples.deque;
  const steps = JSON.parse(readFileSync(new URL('../src/components/deque-steps.json', import.meta.url), 'utf8'));
  const allAtBack = source.replace('plan_push_front', 'plan_push_back');
  assert.notEqual(allAtBack, source, dequeFile);
  // At each cursor update, record the slot from Ready and the state after the read or write.
  const traced = source.replace(
    /index: (\w+), next: (\w+) \} =\s*deque::plan_(\w+)\([\s\S]*?tasks = \2;/g,
    (operation, index, _next, op) => operation + ` print(("${op}", ${index}, tasks.head, tasks.len, slots));`,
  );
  let trace = '';
  for (const { op, index, head, len, slots } of steps) {
    if (op === 'pop_back') trace += `("cancel", ${slots[index]})\n`;
    if (op === 'pop_front') trace += `("run", ${slots[index]})\n`;
    trace += `("${op}", ${index}, ${head}, ${len}, [${slots.join(', ')}])\n`;
  }
  checkVariants(dequeFile, [
    [source, output],
    [traced, trace],
    [allAtBack, '("cancel", 90)\n("run", 10)\n("run", 20)\n("run", 30)\n'],
  ], ['--array-heap-limit', '0']);
}

function checkVisited() {
  const { source, output } = examples.visited;
  const larger = source.replace('size: i64 = 65;', 'size: i64 = 66;');
  assert.notEqual(larger, source, visitedFile);
  // Set spare bit 65 before inserting ID 64. Removing 64 should leave the second word at 2.
  const marked = source.replace('[0, 0]', '[0, 2]').replace(
    'print(bits::contains(borrow words, size, 65));',
    `$&
    print(bits::plan_remove(borrow words, size, 64));
    print(bits::contains(borrow words[0 .. 1], size, 63));
    print(bits::plan_insert(borrow words, size, 65));`,
  );
  checkVariants(visitedFile, [
    [source, output],
    [larger, output.replace('None{}', 'Some{value: false}')],
    [marked, output + 'Ready{index: 1, value: 2, changed: true}\nNone{}\nInvalid{}\n'],
  ], ['--array-heap-limit', '0']);
}

function checkFileIds() {
  const { source, output } = examples.fileIds;
  const other = source.replace('arena::id_at(borrow files, 2)', 'arena::id_at(borrow files, 1)');
  const invalid = source.replace('stack[depth] = tower;', 'stack[depth] = depth;');
  checkVariants(fileIds, [[source, output], [other, 'tide\n']]);
  checkDiagnostic(fileIds, invalid, 'depth;', 'type mismatch for assignment to `stack`');
}

function checkWarehouseCounts() {
  const { source, output } = examples.counts;
  const slotTrace = source.replace('print(stock.keys.items);', 'print(stock.keys.slots); print(stock.keys.items);');
  const fromZero = slotTrace.replace('=> id;', '=> 0u64;');
  const full = source.replace('ops, 2)', 'ops, 1)');
  const invalid = source.replace('=> a == b;', '=> false;');
  assert.notEqual(fromZero, slotTrace, countsFile);
  for (const edited of [slotTrace, full, invalid]) assert.notEqual(edited, source, countsFile);
  checkVariants(countsFile, [
    [source, output],
    [slotTrace, '[1, -1, -1, 0]\n' + output],
    [fromZero, '[0, 1, -1, -1]\n' + output],
    [full, 'Full{}\n'],
    [invalid, 'InvalidKey{}\n'],
  ]);
}

function checkRows() {
  const path = join(work, rowsFile);
  writeFileSync(path, rows.source);
  assert.equal(run('run', rowsFile), rows.output, rowsFile);
  const braces = run(...formatRows);
  assert.match(braces, /else \{[\s\S]*?\};/, rowsFile);
  writeFileSync(path, braces);
  assert.equal(run('run', rowsFile), rows.output, 'Row total after --blocks braces');
  assert.equal(run('fmt', rowsFile, '--blocks', 'indent'), rows.source, 'Restore the indented row example');
}

function checkProfile(prefix, infer, blocks, conditions, bodies) {
  const settings = { let: prefix, infer, blocks, conditions, function_bodies: bodies };
  const rules = syntax(settings);
  writeFileSync(join(work, manifest), base + rules);
  writeFileSync(entry, source);
  const text = run('fmt', entry, ...options(settings));
  assert.equal(run(...fmt), text, rules);
  const start = text.indexOf('\nwhile ') + 1;
  const first = text.search(/^(?:let )?weights:/m);
  assert.ok(first > 0 && start > first && text.endsWith('\n'), rules);
  const helper = profiles.helper[`${blocks} ${bodies}`] ??= text.slice(0, first);
  const declarations = profiles.declarations[`${prefix} ${infer}`] ??= text.slice(first, start);
  const loop = profiles.loop[`${blocks} ${conditions}`] ??= text.slice(start);
  assert.equal(helper + declarations + loop, text, rules);
  versions.add(text);

  // The standalone example uses top-level statements.
  writeFileSync(entry, text);
  run('fmt', entry, ...options(settings), '--check');
  assert.equal(run('run', entry), expected, rules);
}

function checkRepl() {
  const repl = ['repl'];
  const show = ['repl', 'syntax', 'show'];
  const set = ['repl', 'syntax', 'set'];
  const declarations = [...set, '--let', 'required', '--infer', 'required', '--blocks', 'braces'];
  const functions = [...set, '--conditions', 'parenthesized', '--function-bodies', 'block'];
  const optional = [...set, '--infer', 'optional'];
  const reset = ['repl', 'syntax', 'reset'];
  const steps = [[show], [repl], [declarations, functions, repl], [optional, show], [reset]];
  const lesson = locale => {
    const { page, blocks, block } = readPage(locale, 'syntax/overview.md');
    const commands = blocks.filter(([, type, body]) => type === 'sh' && body.includes(' -- repl'));
    assert.deepEqual(commands.map(([, , body]) => body), steps.map(group => group.map(cargo).join('')), page.pathname);
    const inputs = blocks.filter(([, type, body]) => type === 'text' && body.includes(':run\n'));
    assert.equal(inputs.length, 2, page.pathname);
    return { defaults: block('toml'), inputs: inputs.map(([, , body]) => body) };
  };
  const example = lesson('');
  assert.deepEqual(lesson('en/'), example, 'The REPL examples differ between Japanese and English');
  const { defaults, inputs: [indented, braced] } = example;

  const cwd = mkdtempSync(join(work, 'repl-project-'));
  const config = mkdtempSync(join(work, 'repl-config-'));
  const env = { ...process.env, LOCALAPPDATA: config, XDG_CONFIG_HOME: config };
  const invoke = (args, input = '') => execFileSync(cli, args, {
    cwd, env, input, encoding: 'utf8', stdio: 'pipe', timeout: 10000, windowsHide: true,
  }).replaceAll('\r\n', '\n');
  const project = join(cwd, 'Cerune.toml');
  writeFileSync(project, toml);
  assert.equal(invoke(show), defaults);
  assert.equal(invoke(repl, indented), 'ready\n');
  const outer = indented.replace('    else:\n        label = "ready";', 'else:\n    label = "ready";');
  assert.equal(invoke(repl, outer), 'pending\n');

  invoke(declarations);
  invoke(functions);
  const settings = { let: 'required', infer: 'required', blocks: 'braces', conditions: 'parenthesized', function_bodies: 'block' };
  assert.equal(invoke(show), syntax(settings));
  assert.equal(invoke(repl, braced), 'ready\n');
  const omitted = braced.replace('let grams: infer =', 'let grams: =');
  const eof = omitted.replace(/:run\n:quit\n$/, '');
  assert.notEqual(eof, omitted);
  for (const input of ['print(0);\n:reset\n' + omitted, eof]) {
    assert.throws(() => invoke(repl, input), error =>
      error.status === 1 && error.stdout === '' && /REPL requires 'infer'.*2:10/.test(error.stderr));
  }
  invoke(optional);
  assert.equal(invoke(show), syntax({ ...settings, infer: 'optional' }));
  assert.equal(invoke(repl, omitted), 'ready\n');
  assert.equal(invoke(repl, braced), 'ready\n');
  invoke(reset);
  assert.equal(invoke(show), defaults);
  assert.equal(invoke(repl, indented), 'ready\n');
  assert.equal(readFileSync(project, 'utf8'), toml);
}

function checkIndentation() {
  const file = 'syntax_indent.ceru';
  const listing = locale => readPage(locale, 'syntax/overview.md').block(`cerune title="${file}"`);
  const original = listing('');
  assert.equal(listing('en/'), original);
  const variants = [
    [original, '3\n'],
    [original.replace('print(count);', '    print(count);'), '0\n1\n2\n2\n3\n'],
    [original.replace('grams > 500', 'grams >= 500'), '4\n'],
  ];
  checkVariants(file, variants);
}

function checkLetRule() {
  // The initial example omits let. The two rules differ on the next edit.
  const file = join(work, manifest);
  const withLet = 'fn main() -> void {\n    let mut i: i64 = 0;\n    print(i);\n}\n';
  writeFileSync(entry, withLet);
  writeFileSync(file, base + syntax({ let: 'optional' }));
  run(...check);
  assert.equal(run(...fmt), withLet);
  writeFileSync(file, base + syntax({ let: 'forbidden' }));
  assert.throws(() => run(...check), error =>
    error.status === 1 && /forbids 'let'.*main\.ceru:2:5/.test(error.stderr));
  assert.equal(run(...fmt), withLet.replace('let mut', 'mut'));
}

function checkProject() {
  const start = source.indexOf('weights:');
  assert.ok(start > 0);
  writeFileSync(entry, `${source.slice(0, start)}fn main() -> void {\n${source.slice(start)}}\n`);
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
  checkRows();
  checkColumn();
  checkBorrowedCalls();
  checkRowLoans();
  checkStock();
  checkKeys();
  checkWarehouseCounts();
  checkDeque();
  checkVisited();
  checkFileIds();
  checkIndentation();
  checkRepl();
  mkdirSync(join(work, 'review-project/src'), { recursive: true });
  checkLetRule();
  checkProject();
  for (const prefix of words) for (const infer of words) {
    for (const blocks of ['either', 'braces', 'indent']) {
      for (const conditions of ['either', 'parenthesized', 'bare']) {
        for (const bodies of ['either', 'block', 'expression']) {
          checkProfile(prefix, infer, blocks, conditions, bodies);
        }
      }
    }
  }
  assert.equal(versions.size, 48, 'Distinct formatted versions of review.ceru');
} finally {
  rmSync(work, { recursive: true, force: true });
}

if (mode === '--write') writeFileSync(output, JSON.stringify(profiles, null, 2) + '\n');
else assert.deepEqual(profiles, JSON.parse(readFileSync(output, 'utf8')), 'Run with --write to update review-profiles.json');
console.log('Verified 243 settings (48 versions), the optional and forbidden let rules, the indented loop, REPL settings and both parcel spellings, both review project configurations, binding-else, generic function values and source locations, borrowed records and slices, forward and reverse row searches with borrowed and by-value queries, row copies and storage limits, scalar offsets -1 through 17, stock limits, key lookups, hash collisions, insertion errors, deque slots and cursor changes, bitset edits, typed file IDs and comparison diagnostics on four routes');
