import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIGURATION } from '../src/core/configuration.js';
import { prepareSimulationInput } from '../src/core/input.js';
import { comparePolicies } from '../src/core/policy-comparison.js';
import { createConfigurationController } from '../src/ui/configuration-controller.js';

const configuration = { ...DEFAULT_CONFIGURATION, memoryCells: 16, cacheLines: 2,
  cellsPerBlock: 1, mapping: 'fully-associative', replacement: 'RANDOM' };

test('FIFO e LRU começam vazios e divergem no cenário de aceite', () => {
  const { input } = prepareSimulationInput(configuration, '0, 1, 0, 2, 0');
  const result = comparePolicies(input);
  assert.deepEqual(result.fifo, { hits: 1, misses: 4 });
  assert.deepEqual(result.lru, { hits: 2, misses: 3 });
  assert.deepEqual(result.rows.map(row => row.address), [0, 1, 0, 2, 0]);
  assert.deepEqual(result.rows.map(row => row.fifo.result), ['miss', 'miss', 'hit', 'miss', 'miss']);
  assert.deepEqual(result.rows.map(row => row.lru.result), ['miss', 'miss', 'hit', 'miss', 'hit']);
  assert.deepEqual(result.rows.map(row => row.fifo.removedBlock), [null, null, null, 0, 1]);
  assert.deepEqual(result.rows.map(row => row.lru.removedBlock), [null, null, null, 1, null]);
  assert.equal(input.configuration.replacement, 'RANDOM');
  assert.deepEqual(comparePolicies(input), result);
});

test('mapeamento por conjunto usa números de blocos, não endereços ou tags', () => {
  const { input } = prepareSimulationInput({ ...configuration, cacheLines: 4,
    cellsPerBlock: 2, mapping: 'set-associative', ways: 2 }, '0, 4, 1, 8, 0');
  const result = comparePolicies(input);
  assert.equal(result.rows[3].fifo.removedBlock, 0);
  assert.equal(result.rows[3].lru.removedBlock, 2);
  assert.deepEqual(result.fifo, { hits: 1, misses: 4 });
  assert.deepEqual(result.lru, { hits: 2, misses: 3 });
});

test('rejeita configuração inválida ou com uma via', () => {
  const { input } = prepareSimulationInput({ ...configuration, mapping: 'direct' }, '0');
  assert.throws(() => comparePolicies(input), RangeError);
  assert.throws(() => comparePolicies({ configuration, addresses: [] }), RangeError);
  assert.throws(() => comparePolicies({ configuration, addresses: [16] }), RangeError);
  const single = prepareSimulationInput({ ...configuration, cacheLines: 1 }, '0').input;
  assert.throws(() => comparePolicies(single), RangeError);
});

test('controlador valida a comparação sem preparar nem invalidar a simulação normal', () => {
  let prepared = 0, invalidated = 0;
  const controller = createConfigurationController({
    onPrepared: () => prepared++, onInvalidated: () => invalidated++,
  });
  assert.equal(controller.view().canCompare, false);
  for (const [field, value] of Object.entries(configuration)) controller.setField(field, value);
  controller.setSequence('0, 1, 0, 2, 0');
  assert.equal(controller.view().canCompare, true);
  controller.prepare();
  const before = controller.view();
  const count = invalidated;
  const comparisonInput = controller.prepareComparison();
  assert.deepEqual(comparisonInput, before.preparedInput);
  assert.deepEqual(controller.view(), before);
  assert.equal(prepared, 1);
  assert.equal(invalidated, count);
  controller.setSequence('16');
  assert.equal(controller.view().canCompare, false);
  assert.equal(controller.prepareComparison(), null);
  controller.setSequence('0');
  controller.setField('mapping', 'set-associative');
  controller.setField('ways', 1);
  assert.equal(controller.view().canCompare, false);
  controller.setField('ways', 2);
  assert.equal(controller.view().canCompare, true);
});
