import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareSimulationInput } from '../src/core/input.js';
import { comparePolicies } from '../src/core/policy-comparison.js';
import { DEFAULT_CONFIGURATION } from '../src/core/configuration.js';

function prepare(configuration = {}, sequence = '0, 1, 0, 2, 0') {
  const result = prepareSimulationInput({
    ...DEFAULT_CONFIGURATION, memoryCells: 8, cacheLines: 2, cellsPerBlock: 1,
    mapping: 'fully-associative', ...configuration,
  }, sequence);
  assert.equal(result.ok, true);
  return result.input;
}

test('FIFO e LRU divergem no quarto acesso e mantêm seus próprios totais', () => {
  const input = prepare({ replacement: 'RANDOM' });
  const result = comparePolicies(input);
  assert.deepEqual(result.fifo, { hits: 1, misses: 4 });
  assert.deepEqual(result.lru, { hits: 2, misses: 3 });
  assert.deepEqual(result.rows.map(row => row.address), [0, 1, 0, 2, 0]);
  assert.deepEqual(result.rows.map(row => [row.fifo.result, row.fifo.removedBlock, row.lru.result, row.lru.removedBlock]), [
    ['miss', null, 'miss', null], ['miss', null, 'miss', null],
    ['hit', null, 'hit', null], ['miss', 0, 'miss', 1], ['miss', 1, 'hit', null],
  ]);
  assert.equal(input.configuration.replacement, 'RANDOM');
  assert.deepEqual(comparePolicies(input), result);
});

test('usa o número do bloco em cache por conjunto com blocos de duas células', () => {
  const result = comparePolicies(prepare({ cacheLines: 4, ways: 2, mapping: 'set-associative', memoryCells: 32, cellsPerBlock: 2 }, '0, 4, 1, 8, 0'));
  assert.equal(result.rows[3].fifo.removedBlock, 0);
  assert.equal(result.rows[3].lru.removedBlock, 2);
  assert.equal(result.lru.hits, 2);
});

test('rejeita mapeamento direto e configurações de uma via', () => {
  assert.throws(() => comparePolicies(prepare({ mapping: 'direct' })), RangeError);
  assert.throws(() => comparePolicies(prepare({ cacheLines: 1 })), RangeError);
  assert.throws(() => comparePolicies(prepare({ mapping: 'set-associative', ways: 1 })), RangeError);
});
