import test from 'node:test';
import assert from 'node:assert/strict';
import { safeJson } from './json.js';

test('safeJson never lets a value close the script tag it is placed in', () => {
  const out = safeJson({ description: 'a </script><script>alert(1)</script> b' });
  assert.ok(!out.includes('</script>') && !out.includes('<'));
});

test('safeJson still parses back to the same value', () => {
  const value = { a: 'x < y > z & w', n: [1, 2], s: 'quote " and \ backslash' };
  assert.deepEqual(JSON.parse(safeJson(value)), value);
});
