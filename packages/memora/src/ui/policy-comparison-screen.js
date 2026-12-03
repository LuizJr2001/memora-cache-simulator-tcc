import { comparePolicies } from '../core/policy-comparison.js';

export function mountPolicyComparison(document, { onBack = () => {} } = {}) {
  const byId = id => document.getElementById(id);
  const labels = { 'fully-associative': 'Totalmente associativa', 'set-associative': 'Associativa por conjunto' };
  byId('policy-comparison-back').addEventListener('click', onBack);

  function cell(row, value, className = '') {
    const td = document.createElement('td');
    td.textContent = String(value);
    if (className) td.className = className;
    row.append(td);
  }

  function render(input) {
    const result = comparePolicies(input);
    const c = input.configuration;
    byId('policy-configuration').textContent =
      `${labels[c.mapping]} · ${c.cacheLines} linhas · ${c.ways} vias por conjunto · ${c.cellsPerBlock} célula(s) por bloco · ${input.addresses.length} acesso(s)`;
    for (const policy of ['fifo', 'lru']) {
      byId(`${policy}-hits`).textContent = String(result[policy].hits);
      byId(`${policy}-misses`).textContent = String(result[policy].misses);
    }
    const fragment = document.createDocumentFragment();
    for (const access of result.rows) {
      const row = document.createElement('tr');
      if (access.fifo.result !== access.lru.result || access.fifo.removedBlock !== access.lru.removedBlock) {
        row.classList.add('policy-difference');
      }
      cell(row, access.number);
      cell(row, access.address);
      for (const policy of ['fifo', 'lru']) {
        const entry = access[policy];
        const hit = entry.result === 'hit';
        cell(row, hit ? 'Acerto' : 'Falta', hit ? 'success-text' : 'error-text');
        cell(row, entry.removedBlock ?? '—');
      }
      fragment.append(row);
    }
    byId('policy-comparison-rows').replaceChildren(fragment);
    byId('policy-comparison-rows').closest('.policy-table-scroll').scrollTop = 0;
  }

  return { render };
}
