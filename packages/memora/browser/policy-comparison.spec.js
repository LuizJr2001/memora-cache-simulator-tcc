import { test, expect } from '@playwright/test';

const fields = {
  bytesPerCell: '1', memoryCells: '4096', cellsPerBlock: '1', cacheLines: '2',
  mapping: 'fully-associative', ways: '2', replacement: 'RANDOM', sequence: '0, 1, 0, 2, 0',
};

async function configure(page) {
  await page.goto('/');
  for (const id of ['bytesPerCell', 'memoryCells', 'cellsPerBlock', 'cacheLines', 'sequence']) {
    await page.locator('#' + id).fill(fields[id]);
  }
  await page.locator('#mapping').selectOption(fields.mapping);
  await page.locator('#replacement').selectOption(fields.replacement);
}

test('comparação disponível apenas para parâmetros, sequência e vias válidos', async ({ page }) => {
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Comparar FIFO e LRU' });
  await expect(button).toBeDisabled();
  await configure(page);
  await expect(button).toBeEnabled();
  await page.locator('#sequence').fill('');
  await expect(button).toBeDisabled();
  await page.locator('#sequence').fill(fields.sequence);
  await page.locator('#memoryCells').fill('100');
  await expect(button).toBeDisabled();
  await page.locator('#memoryCells').fill('4096');
  await page.locator('#cacheLines').fill('1');
  await expect(button).toBeDisabled();
  await page.locator('#cacheLines').fill('2');
  await page.locator('#mapping').selectOption('set-associative');
  await page.locator('#ways').selectOption('1');
  await expect(button).toBeDisabled();
  await page.locator('#ways').selectOption('2');
  await expect(button).toBeEnabled();
  await page.locator('#mapping').selectOption('direct');
  await expect(button).toBeDisabled();
});

test('resultados obrigatórios, retorno, nova comparação e simulação convencional', async ({ page }) => {
  await configure(page);
  const button = page.getByRole('button', { name: 'Comparar FIFO e LRU' });
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Comparar FIFO e LRU' })).toBeFocused();
  const rows = page.locator('#policy-comparison-table tbody tr');
  await expect(rows).toHaveCount(5);
  const expected = [
    ['1', '0', 'Falta', '—', 'Falta', '—'],
    ['2', '1', 'Falta', '—', 'Falta', '—'],
    ['3', '0', 'Acerto', '—', 'Acerto', '—'],
    ['4', '2', 'Falta', '0', 'Falta', '1'],
    ['5', '0', 'Falta', '1', 'Acerto', '—'],
  ];
  for (let i = 0; i < expected.length; i++) await expect(rows.nth(i).locator('td')).toHaveText(expected[i]);
  for (const [id, total] of Object.entries({ 'fifo-hits': '1', 'fifo-misses': '4', 'lru-hits': '2', 'lru-misses': '3' })) {
    await expect(page.locator('#' + id)).toHaveText(total);
  }
  await page.getByRole('button', { name: 'Voltar à configuração' }).click();
  for (const [id, value] of Object.entries(fields)) await expect(page.locator('#' + id)).toHaveValue(value);
  await page.locator('#sequence').fill('0, 0');
  await button.click();
  await expect(rows).toHaveCount(2);
  await expect(page.locator('#fifo-hits')).toHaveText('1');
  await expect(page.locator('#lru-misses')).toHaveText('1');
  await page.getByRole('button', { name: 'Voltar à configuração' }).click();
  await page.locator('#prepare-input').click();
  await expect(page.locator('#simulation-screen')).toBeVisible();
  await expect(page.locator('#sim-progress')).toHaveText('0 / 2');
  await page.locator('#sim-next').click();
  await page.locator('#sim-next').click();
  await expect(page.locator('#sim-hits')).toHaveText('1');
  await expect(page.locator('#sim-misses')).toHaveText('1');
});

test('tabela rolável sem extrapolar a página em tela estreita', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await configure(page);
  await page.locator('#compare-policies').click();
  const region = page.getByRole('region', { name: 'Tabela de comparação FIFO e LRU' });
  await expect(region).toBeVisible();
  await region.focus();
  await expect(region).toBeFocused();
  expect(await region.evaluate(node => node.scrollWidth > node.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
