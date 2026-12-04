import { comparePolicies } from '../core/policy-comparison.js';

export function mountPolicyComparison(document, { onBack = () => {} } = {}) {
  const byId = id => document.getElementById(id);
  byId('back-to-configuration').addEventListener('click', onBack);

  function render(input) {
    const { fifo, lru, rows } = comparePolicies(input);
    for (const [policy, statistics] of [['fifo', fifo], ['lru', lru]]) {
      byId(policy + '-hits').textContent = statistics.hits;
      byId(policy + '-misses').textContent = statistics.misses;
    }

    const body = byId('policy-comparison-table').tBodies[0];
    const fragment = document.createDocumentFragment();
    for (const row of rows) {
      const tr = document.createElement('tr');
      for (const value of [row.number, row.address]) {
        const td = tr.insertCell();
        td.textContent = value;
      }
      for (const access of [row.fifo, row.lru]) {
        const result = tr.insertCell();
        const indicator = document.createElement('span');
        indicator.className = 'analysis-result' + (access.result === 'hit' ? ' is-hit' : '');
        indicator.textContent = access.result === 'hit' ? 'Acerto' : 'Falta';
        result.append(indicator);
        tr.insertCell().textContent = access.removedBlock ?? '—';
      }
      fragment.append(tr);
    }
    body.replaceChildren(fragment);
  }

  return { render };
}
