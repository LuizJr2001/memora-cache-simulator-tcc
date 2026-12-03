import { test, expect } from '@playwright/test';

async function configure(page) {
  await page.locator('#memoryCells').fill('16');
  await page.locator('#cellsPerBlock').fill('1');
  await page.locator('#cacheLines').fill('2');
  await page.locator('#mapping').selectOption('fully-associative');
  await page.locator('#replacement').selectOption('RANDOM');
  await page.locator('#sequence').fill('0, 1, 0, 2, 0');
}

test.beforeEach(async ({ page }) => { await page.goto('/'); });

test('compara FIFO e LRU, preserva todos os campos e mantém a simulação normal', async ({ page }) => {
  await configure(page);
  const action = page.getByRole('button', { name: 'Comparar FIFO e LRU' });
  await expect(action).toBeEnabled();
  const fields = page.locator('#configure-form input, #configure-form select, #sequence');
  const values = await fields.evaluateAll(nodes => nodes.map(node => [node.id, node.value]));
  await action.click();
  await expect(page.getByRole('heading', { name: 'Comparar FIFO e LRU' })).toBeFocused();
  await expect(page.locator('#configuration-screen')).toBeHidden();
  await expect(page.locator('#simulation-screen')).toBeHidden();
  const rows = page.locator('#policy-comparison-table tbody tr');
  await expect(rows).toHaveCount(5);
  expect(await rows.nth(3).locator('td').allTextContents()).toEqual(['4','2','Falta','0','Falta','1']);
  expect(await rows.nth(4).locator('td').allTextContents()).toEqual(['5','0','Falta','1','Acerto','—']);
  for (const [id, value] of [['fifo-hits','1'],['fifo-misses','4'],['lru-hits','2'],['lru-misses','3']]) {
    await expect(page.locator('#' + id)).toHaveText(value);
  }
  await page.getByRole('button', { name: 'Voltar à configuração' }).click();
  await expect(action).toBeFocused();
  expect(await fields.evaluateAll(nodes => nodes.map(node => [node.id, node.value]))).toEqual(values);
  await page.locator('#prepare-input').click();
  await expect(page.locator('#simulation-screen')).toBeVisible();
  await expect(page.locator('#sim-progress')).toHaveText('0 / 5');
  await page.locator('#sim-next').click();
  await expect(page.locator('#sim-misses')).toHaveText('1');
  await page.locator('#tab-configure').click();
  await action.click();
  await page.getByRole('button', { name: 'Voltar à configuração' }).click();
  await page.locator('#tab-simulate').click();
  await expect(page.locator('#sim-progress')).toHaveText('1 / 5');
});

test('habilita somente com entrada válida e mais de uma via', async ({ page }) => {
  const action = page.getByRole('button', { name: 'Comparar FIFO e LRU' });
  await expect(action).toBeDisabled();
  await configure(page);
  await expect(action).toBeEnabled();
  await page.locator('#sequence').fill('16');
  await expect(action).toBeDisabled();
  await page.locator('#sequence').fill('0');
  await page.locator('#cacheLines').fill('1');
  await expect(action).toBeDisabled();
  await page.locator('#cacheLines').fill('4');
  await page.locator('#mapping').selectOption('set-associative');
  await page.locator('#ways').selectOption('1');
  await expect(action).toBeDisabled();
  await page.locator('#ways').selectOption('2');
  await expect(action).toBeEnabled();
});

test('a tabela permanece acessível por rolagem local em telas estreitas', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await configure(page);
  await page.locator('#compare-policies').click();
  await expect(page.locator('#policy-comparison-table')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const scroll = page.getByRole('region', { name: 'Resultados FIFO e LRU por acesso' });
  expect(await scroll.evaluate(node => node.scrollWidth > node.clientWidth)).toBe(true);
});
