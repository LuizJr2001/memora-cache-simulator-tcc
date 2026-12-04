import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareSimulationInput } from '../src/core/input.js';
import { comparePolicies } from '../src/core/policy-comparison.js';
import { createSimulation } from '../src/core/simulation.js';
import { createConfigurationController } from '../src/ui/configuration-controller.js';

const configuration = {
  bytesPerCell: 1, memoryCells: 4096, cellsPerBlock: 1, cacheLines: 2,
  mapping: 'fully-associative', ways: 2, replacement: 'RANDOM',
};
const sequence = '0, 1, 0, 2, 0';

test('FIFO e LRU: cenário obrigatório, bloco zero e estados independentes', () => {
  const { input } = prepareSimulationInput(configuration, sequence);
  const conventional = createSimulation(input, { random: () => 0 });
  conventional.nextAccess();
  const before = conventional.view();
  const result = comparePolicies(input);
  assert.deepEqual([result.fifo.hits, result.fifo.misses, result.lru.hits, result.lru.misses], [1, 4, 2, 3]);
  assert.deepEqual(result.rows.map(r => [r.number, r.address, r.fifo.result, r.fifo.removedBlock, r.lru.result, r.lru.removedBlock]), [
    [1, 0, 'miss', null, 'miss', null],
    [2, 1, 'miss', null, 'miss', null],
    [3, 0, 'hit', null, 'hit', null],
    [4, 2, 'miss', 0, 'miss', 1],
    [5, 0, 'miss', 1, 'hit', null],
  ]);
  assert.deepEqual(conventional.view(), before);
  assert.equal(input.configuration.replacement, 'RANDOM');
  assert.deepEqual(comparePolicies(input), result);
});

test('bloco removido não é endereço, via ou tag em mapeamento por conjunto', () => {
  const { input } = prepareSimulationInput({ ...configuration, cellsPerBlock: 4, cacheLines: 4, mapping: 'set-associative' }, '9, 17, 25');
  const { rows } = comparePolicies(input);
  assert.equal(rows[2].fifo.removedBlock, 2);
  assert.equal(rows[2].lru.removedBlock, 2);
});

test('controlador valida vias efetivas e sequência sem preparar a simulação convencional', () => {
  let prepared = 0;
  const controller = createConfigurationController({ onPrepared: () => prepared++ });
  assert.equal(controller.view().canCompare, false);
  assert.equal(controller.comparisonInput(), null);
  for (const [field, value] of Object.entries({ ...configuration, ways: 1 })) controller.setField(field, value);
  controller.setSequence(sequence);
  assert.equal(controller.view().canCompare, true);
  const before = controller.view();
  const result = comparePolicies(controller.comparisonInput());
  assert.equal(result.lru.hits, 2);
  assert.deepEqual(controller.view(), before);
  assert.equal(prepared, 0);
  controller.setSequence('0, 0');
  assert.equal(comparePolicies(controller.comparisonInput()).fifo.hits, 1);
  controller.setSequence('4096');
  assert.equal(controller.comparisonInput(), null);
  controller.setSequence(sequence);
  controller.setField('memoryCells', 100);
  assert.equal(controller.comparisonInput(), null);
  controller.setField('memoryCells', 4096);
  controller.setField('cacheLines', 1);
  assert.equal(controller.comparisonInput(), null);
  controller.setField('cacheLines', 2);
  controller.setField('mapping', 'set-associative');
  assert.equal(controller.comparisonInput(), null);
  controller.setField('ways', 2);
  assert.equal(controller.view().canCompare, true);
  controller.prepare();
  assert.equal(prepared, 1);
  assert.equal(controller.view().preparedInput.configuration.replacement, 'RANDOM');
});
