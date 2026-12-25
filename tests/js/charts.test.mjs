/*
 * The charts use a trimmed D3 build. Every d3.* name in charts.js must be
 * exported by it, or the chart stops drawing without any server-side error.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

test('the bundled D3 subset has every function the charts use', () => {
  const context = { document: { documentElement: {} } };
  context.window = context;
  vm.runInNewContext(`${read('public/assets/vendor/d3-vitaliq-7.min.js')};this.names = Object.keys(d3)`, context);
  const used = [...new Set([...read('public/assets/js/charts.js').matchAll(/\bd3\.(\w+)/g)].map((m) => m[1]))];
  assert.ok(used.length > 5);
  assert.deepEqual(used.filter((name) => !context.names.includes(name)), []);
});
