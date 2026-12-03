import { createSimulation } from './simulation.js';
import { prepareSimulationInput } from './input.js';

/** Compara duas execuções independentes, sem alterar a configuração original. */
export function comparePolicies(input) {
  if (!Array.isArray(input?.addresses)) throw new RangeError('Informe uma sequência válida');
  const prepared = prepareSimulationInput(input.configuration, input.addresses.join(', '));
  if (!prepared.ok || prepared.input.configuration.ways <= 1) {
    throw new RangeError('A comparação exige configuração válida com mais de uma via por conjunto');
  }

  function run(replacement) {
    const simulator = createSimulation({
      ...prepared.input, configuration: { ...prepared.input.configuration, replacement },
    });
    let state = simulator.view();
    const accesses = [];
    while (!state.done) {
      state = simulator.nextAccess();
      const access = state.lastAccess;
      accesses.push({
        result: access.result,
        removedBlock: access.replaced ? access.lineBefore.block : null,
      });
    }
    return { accesses, hits: state.statistics.hits, misses: state.statistics.misses };
  }

  const fifo = run('FIFO');
  const lru = run('LRU');
  return {
    fifo: { hits: fifo.hits, misses: fifo.misses },
    lru: { hits: lru.hits, misses: lru.misses },
    rows: prepared.input.addresses.map((address, index) => ({
      number: index + 1, address, fifo: fifo.accesses[index], lru: lru.accesses[index],
    })),
  };
}
