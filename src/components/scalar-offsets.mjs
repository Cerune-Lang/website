export const shopName = '港のCafe\u0301🌙';

export function scalarOffsets(endLabel = 'End') {
  const encoder = new TextEncoder();
  const offsets = [ { glyph: '−', bytes: [{ offset: -1, result: 'OutOfBounds' }] } ];
  let start = 0;
  for (const scalar of shopName) {
    const bytes = encoder.encode(scalar);
    const end = start + bytes.length;
    const hex = scalar.codePointAt(0)?.toString(16).toUpperCase().padStart(4, '0');
    offsets.push({
      glyph: scalar === '\u0301' ? '◌́' : scalar,
      bytes: Array.from(bytes, (_, index) => ({
        offset: start + index,
        result: index === 0 ? `Value · U+${hex} · ${start}..${end}` : 'Inside',
      })),
    });
    start = end;
  }
  offsets.push(
    { glyph: endLabel, bytes: [{ offset: start, result: 'End' }] },
    { glyph: '+', bytes: [{ offset: start + 1, result: 'OutOfBounds' }] },
  );
  return offsets;
}
