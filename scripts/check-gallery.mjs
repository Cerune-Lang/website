import { evaluateBloom } from '../src/components/bloom.mjs';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const wasm = readFileSync('public/gallery/bloom.wasm');
const sha = data => createHash('sha256').update(data).digest('hex');
assert.equal(sha(wasm),'837ae60ef2e0219fc29a0c0e3381362d987f42594d9926fade6290205bf4fe27');
const module = new WebAssembly.Module(wasm);
const variants = new Set();
for (let t=0; t<=12; t++) {
  const {commands,frames} = evaluateBloom(module,t);
  assert.equal(commands.length,520);
  // Native Cerune output including both frame terminators.
  if (t===6) assert.equal(sha(frames.join('')),'f438f7182c5bb6c3b08fb77d24d36a5404612025b1e849d74bdb40757f62a34f');
  variants.add(sha(JSON.stringify(commands.slice(2,-3))));
}
assert.equal(variants.size,13);
for(const n of [-1,13,1.5,NaN]) assert.throws(()=>evaluateBloom(module,n),RangeError);
console.log('Bloom: 13 WebAssembly scenes verified');
