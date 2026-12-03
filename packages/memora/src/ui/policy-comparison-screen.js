import { comparePolicies } from '../core/policy-comparison.js';

export function mountPolicyComparisonScreen(document, { onBack }) {
  const byId = id => document.getElementById(id);
  const screen = byId('policy-comparison-screen');
  const body = byId('policy-comparison-table').tBodies[0];
  const format = value => new Intl.NumberFormat('pt-BR').format(value);

  function cell(row, value, className) {
    const td = document.createElement('td');
    td.textContent = value;
    if (className) td.className = className;
    row.append(td);
  }

  byId('back-to-configuration').addEventListener('click', onBack);
  return {
    screen,
    render(input) {
      const comparison = comparePolicies(input);
      for (const policy of ['fifo', 'lru']) {
        for (const metric of ['hits', 'misses']) {
          byId(policy + '-' + metric).textContent = format(comparison[policy][metric]);
        }
      }
      const { configuration: c, layout } = input;
      byId('policy-comparison-detail').textContent =
        format(comparison.rows.length) + ' acessos · ' + format(c.cacheLines) + ' linhas · ' +
        format(layout.setCount) + ' conjuntos · ' + format(c.ways) + ' vias por conjunto · ' +
        format(c.cellsPerBlock) + ' célula(s) por bloco';
      body.replaceChildren(...comparison.rows.map(access => {
        const row = document.createElement('tr');
        row.dataset.access = String(access.number);
        cell(row, format(access.number));
        cell(row, format(access.address));
        for (const policy of ['fifo', 'lru']) {
          const { result, removedBlock } = access[policy];
          cell(row, result === 'hit' ? 'Acerto' : 'Falta', 'policy-' + result);
          cell(row, removedBlock === null ? '—' : format(removedBlock));
        }
        return row;
      }));
      body.closest('.table-scroll').scrollTop = 0;
      body.closest('.table-scroll').scrollLeft = 0;
    },
  };
}
