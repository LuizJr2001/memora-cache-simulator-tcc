import { createSimulation } from './simulation.js';

/** Executa duas caches independentes usando exclusivamente o motor existente. */
export function comparePolicies(input) {
  if (!input?.configuration || input.configuration.ways <= 1 ||
      input.configuration.mapping === 'direct') {
    throw new RangeError('A comparação exige mais de uma via por conjunto');
  }

  function run(replacement) {
    const simulation = createSimulation({
      ...input,
      configuration: { ...input.configuration, replacement },
    });
    const accesses = [];
    let state = simulation.view();
    while (!state.done) {
      state = simulation.nextAccess();
      const access = state.lastAccess;
      accesses.push({
        number: access.number,
        address: access.address,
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
    rows: fifo.accesses.map((access, index) => ({
      number: access.number,
      address: access.address,
      fifo: { result: access.result, removedBlock: access.removedBlock },
      lru: { result: lru.accesses[index].result, removedBlock: lru.accesses[index].removedBlock },
    })),
  };
}
