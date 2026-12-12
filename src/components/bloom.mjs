// The site runs only the bundled Bloom program. Its five imports have no file or network access.
export function evaluateBloom(module, twist) {
  if (!Number.isInteger(twist) || twist < 0 || twist > 12) throw new RangeError('Twist');
  const input = 'V\n3\n' + twist + '\nQ\n';
  let cursor = 0, size = 0;
  const bytes = new Uint8Array(65536);
  const frames = [];
  const { exports } = new WebAssembly.Instance(module, { cerune: {
    stdin_status_v1: () => 0,
    read_stdin_byte_v1: () => cursor < input.length ? [input.charCodeAt(cursor++), 0] : [0, 1],
    write_stdout_v1(bits, n) {
      if (n < 1 || n > 8 || size + n > bytes.length) throw Error('Output limit');
      for (let i = 0; i < n; i++) {
        bytes[size++] = Number(bits & 255n);
        bits >>= 8n;
      }
      return n;
    },
    flush_stdout_v1() {
      frames.push(new TextDecoder('utf8',{fatal:true}).decode(bytes.subarray(0,size)));
      size = 0;
      return 0;
    },
    write_error_byte() { throw Error('Bloom stopped'); }
  } });
  exports.main();
  if (frames.length !== 2 || size || cursor !== input.length) throw Error('Incomplete run');
  const lines = frames[1].trimEnd().split('\n');
  const commands = [];
  for (let i=0; i<lines.length; i+=2) {
    const row = JSON.parse(lines[i]);
    if (!Array.isArray(row) || row.length!==9 || !row.every(Number.isSafeInteger) ||
        ![100,20,22,23,11,17,101].includes(row[0]) ||
        row[8] !== (lines[i+1] ?? '').length) throw Error('Invalid Bloom output');
    commands.push(row);
  }
  if (commands.at(-1)?.[0] !== 101 || commands.at(-2)?.[2] !== twist) throw Error('Wrong frame');
  return { commands, frames };
}
