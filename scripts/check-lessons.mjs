import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const [, , binary] = process.argv;
if (!binary || binary.startsWith('-') || process.argv.length !== 3) {
  throw new Error('Usage: node scripts/check-lessons.mjs <cerune>');
}
const cli = resolve(binary);
const workerSource = 'style_workers.ceru';
const workerInput = 'style_workers.json';

function examples(locale) {
  const programs = new Map();
  for (const section of ['how', 'types', 'paradigms', 'syntax']) {
    const dir = new URL(`../src/content/docs/${locale}${section}/`, import.meta.url);
    for (const page of readdirSync(dir).filter(name => /\.mdx?$/.test(name))) {
      const text = readFileSync(new URL(page, dir), 'utf8').replaceAll('\r\n', '\n');
      for (const [, info, source] of text.matchAll(/^```([^\n]*)\n([\s\S]*?)^```$/gm)) {
        const name = info === `json title="${workerInput}"` ? workerInput
          : /^cerune title="([^"]+\.ceru)"$/.exec(info)?.[1];
        if (!name) continue;
        if (programs.has(name)) assert.equal(source, programs.get(name), `${name} differs in ${locale}${section}/${page}`);
        programs.set(name, source);
      }
    }
  }
  return programs;
}

const programs = examples('');
assert.deepEqual(examples('en/'), programs, 'Japanese and English lesson files differ');

// Only the cases below run. Markdown supplies source text, never commands or paths.
const routes = [['run'], ['run-mir'], ['run-mir', '--ssa'], ['run-vm']];
const order = ['--', 'tea', 'milk', 'bread', 'rice'];
const receipt = [
  { event: 'call', function: 'module_2_arg_count', node: 22, file: 1, start: 98, end: 114 },
  { event: 'return', function: 'module_2_arg_count', node: 6, file: 2, start: 164, end: 192 },
  { event: 'call', function: 'module_1_price', node: 29, file: 1, start: 166, end: 178 },
  { event: 'return', function: 'module_1_price', node: 0, file: 1, start: 60, end: 81 },
];
const packed = '(42, 500, false)\n(42, 550, true)\n';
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
  { name: 'types_overview.ceru', stdout: 'true\nfalse\n' },
  {
    name: 'types_overview.ceru', edit: ['is_heavy(500)', 'u8(reading)'], stdout: 'true\n',
    stop: { code: 'integer-conversion-out-of-range', node: 13, file: 0, start: 133, end: 144 },
  },
  { name: 'types_compounds.ceru', stdout: '12\nheavy\n' },
  { name: 'types_functions.ceru', stdout: 'true\nfalse\n' },
  { name: 'types_ownership.ceru', stdout: '[550, 700]\n[500, 500, 700, 480, 550]\ntrue\nfalse\n' },
  {
    name: 'types_overview.ceru', edit: ['i64(reading)', 'reading'],
    error: 'cerune: argument `grams` expects i64, found u16 at 6:19\n',
  },
  {
    name: 'types_compounds.ceru', edit: ['parcel.id', 'parcel.warehouse'],
    error: 'cerune: field `_0` expects ParcelId, found WarehouseId at 12:13\n',
  },
  {
    name: 'types_functions.ceru', edit: ['fn is_heavy))', 'fn has_code))'],
    error: 'cerune: conflicting arguments for T: i64 and string at 13:28\n',
  },
  {
    name: 'types_ownership.ceru', edit: ['array_copy(grams)', 'grams'],
    error: 'cerune: use array_copy to keep a borrowed slice at 2:12\n',
  },
  { name: 'style_count.ceru', stdout: '3\n' },
  { name: 'style_functions.ceru', stdout: '3\n1\n' },
  { name: 'style_parcel.ceru', stdout: packed },
  { name: 'style_parcel.ceru', stdout: packed, args: ['--array-heap-limit', '0'] },
  { name: 'style_columns.ceru', stdout: '[1, 2, 4]\n3\n23\n71\n15\n' },
  { name: workerSource, stdout: '3\n' },
  { name: 'syntax_count.ceru', stdout: '3\n' },
  { name: 'syntax_project.ceru', stdout: 'review\n' },
  { name: 'syntax_order.ceru', stdout: '550\n500\n480\ndone\n' },
  { name: 'syntax_order.ceru', stdout: '550\n500\n480\ndone\n', format: true },
  {
    name: 'syntax_stop.ceru', stdout: '550\n',
    stop: { code: 'division-by-zero', node: 5, file: 0, start: 30, end: 41 },
  },
  {
    name: 'syntax_stop.ceru', stdout: '550\n', format: true,
    stop: { code: 'division-by-zero', node: 5, file: 0, start: 40, end: 51 },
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

function listing(name) {
  const source = programs.get(name);
  assert.ok(source, `Missing lesson file: ${name}`);
  return source;
}

function formatSource(name, source) {
  const file = join(work, 'format.ceru');
  try {
    writeFileSync(file, source, { flag: 'wx' });
    for (const mode of ['--write', '--check']) {
      const args = ['fmt', file, '--let', 'show', '--infer', 'show', mode];
      assert.deepEqual(run(args), { status: 0, stdout: '', stderr: '' }, `${name} fmt ${mode}`);
    }
    return readFileSync(file, 'utf8');
  } finally {
    rmSync(file, { force: true });
  }
}

function check({ name, stdout = '', args = [], stop, trace, fold, edit, error = '', format }) {
  let source = listing(name);
  if (format) source = formatSource(name, source);
  if (edit) {
    assert.equal(source.split(edit[0]).length, 2, `Expected one ${edit[0]} in ${name}`);
    source = source.replace(...edit);
    const file = join(work, name);
    try {
      writeFileSync(file, source, { flag: 'wx' });
      assert.equal(run(['check', name]).status, error ? 1 : 0, name + ' static check');
    } finally {
      rmSync(file, { force: true });
    }
  }
  const stderr = stop ? diagnostic(stop) : error;
  const expected = { status: stderr ? 1 : 0, stdout, stderr };
  const options = stop ? ['--diagnostic-format', 'runtime-v1'] : [];
  for (const [command, ...flags] of routes) {
    const route = [command, '--source-stdin', ...flags, ...options];
    const label = [name, ...route, ...args].join(' ') + (format ? ' after fmt' : edit ? ' with the exercise edit' : '');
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

function checkParcelBytecode() {
  const file = join(work, 'style_parcel.ceru');
  writeFileSync(file, listing('style_parcel.ceru'), { flag: 'wx' });
  try {
    const { status, stdout, stderr } = run(['emit-bytecode', file]);
    assert.equal(status, 0, stderr);
    assert.equal(stderr, '');
    const instructions = stdout.match(/^\.function \d+ pack\([^\n]+\n(?:\.slot [^\n]+\n)+([\s\S]+?)^\.end$/m);
    assert.ok(instructions, 'Missing pack function in bytecode');
    for (const locale of ['', 'en/']) {
      const page = new URL(`../src/content/docs/${locale}internals/vm.md`, import.meta.url);
      const text = readFileSync(page, 'utf8').replaceAll('\r\n', '\n');
      const excerpt = text.match(/^```text title="pack"\n([\s\S]+?)^```$/m);
      assert.equal(excerpt?.[1], instructions[1], `${locale}internals/vm.md pack instructions`);
    }
  } finally {
    rmSync(file);
  }
}

function checkProject() {
  const page = new URL('../src/content/docs/syntax/projects.md', import.meta.url);
  const manifest = readFileSync(page, 'utf8').replaceAll('\r\n', '\n').match(/^```toml\n([\s\S]+?)^```$/m)[1];
  const access = ['--manifest', 'Cerune.toml', '--allow-read', '.'];
  const file = 'src/syntax_project.ceru';
  const original = listing('syntax_project.ceru');
  const formatted = original.replace('grams: infer', 'let grams:').replace('limit:', 'let limit:');
  const inspect = () => run(['project', 'check', ...access]);
  const fmt = ['project', 'fmt', file, ...access];
  mkdirSync(join(work, 'src'));
  writeFileSync(join(work, 'Cerune.toml'), manifest);
  try {
    writeFileSync(join(work, file), original);
    const direct = run(['run', file]);
    assert.deepEqual(direct, { status: 0, stdout: 'review\n', stderr: '' });
    const issue = inspect();
    assert.equal(issue.status, 1);
    assert.match(issue.stderr, /--let show.*syntax_project\.ceru:2:5/);
    assert.deepEqual(run(fmt), { status: 0, stdout: formatted, stderr: '' });
    assert.equal(readFileSync(join(work, file), 'utf8'), original);
    writeFileSync(join(work, file), original.replace('grams: infer', 'let grams: infer'));
    assert.match(inspect().stderr, /--infer hide.*syntax_project\.ceru:2:16/);
    assert.equal(run([...fmt, '--write']).status, 0);
    assert.equal(readFileSync(join(work, file), 'utf8'), formatted);
    assert.equal(inspect().status, 0);
    assert.deepEqual(run(['project', 'run', 'review', ...access]), direct);
  } finally {
    rmSync(join(work, file), { force: true });
    rmSync(join(work, 'Cerune.toml'), { force: true });
    rmdirSync(join(work, 'src'));
  }
}

function checkWorkers() {
  for (const file of [workerSource, workerInput]) {
    writeFileSync(join(work, file), listing(file), { flag: 'wx' });
  }
  const expected = { status: 0, stdout: '[0,1,1,0,1]\n', stderr: '' };
  for (const workers of ['1', '2']) {
    const args = ['compute', workerSource, '--function', 'mark', '--input', workerInput, '--workers', workers];
    assert.deepEqual(run(args), expected, args.join(' '));
  }
}

try {
  assert.deepEqual(run(['--version']), { status: 0, stdout: 'cerune 0.13.0\n', stderr: '' });
  for (const lesson of cases) check(lesson);
  checkParcelBytecode();
  checkWorkers();
  checkProject();
  console.log(`Checked ${cases.length} lesson cases on ${routes.length} routes with Cerune v0.13.0 including project formatting and CPU compute with 1 and 2 workers`);
} finally {
  rmSync(log, { force: true });
  for (const file of [workerSource, workerInput]) rmSync(join(work, file), { force: true });
  rmdirSync(work);
}
