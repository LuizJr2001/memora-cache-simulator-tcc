import { createSimulation } from './simulation.js';

/** Executa cada política com uma cache nova, sem alterar a entrada original. */
export function comparePolicies(input) {
  if (!input || input.configuration.ways <= 1) {
    throw new RangeError('A comparação requer mais de uma via por conjunto');
  }

  function run(replacement) {
    const simulation = createSimulation({
      ...input,
      configuration: { ...input.configuration, replacement },
    });
    let state = simulation.view();
    while (!state.done) state = simulation.nextAccess();
    return state;
  }

  const fifo = run('FIFO');
  const lru = run('LRU');
  const outcome = access => ({
    result: access.result,
    removedBlock: access.replaced ? access.lineBefore.block : null,
  });

  return {
    fifo: fifo.statistics,
    lru: lru.statistics,
    rows: fifo.history.map((access, index) => ({
      number: access.number,
      address: access.address,
      fifo: outcome(access),
      lru: outcome(lru.history[index]),
    })),
  };
}
