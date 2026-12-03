import { test, expect } from '@playwright/test';

test('compara políticas, mantém os parâmetros e permite iniciar a simulação normal', async ({ page }) => {
  await page.goto('/');
  const compare = page.getByRole('button', { name: 'Comparar FIFO e LRU' });
  await expect(compare).toBeDisabled();
  await page.locator('#mapping').selectOption('fully-associative');
  await page.locator('#cacheLines').fill('2');
  await page.locator('#cellsPerBlock').fill('1');
  await page.locator('#memoryCells').fill('8');
  await page.locator('#bytesPerCell').fill('2');
  await page.locator('#replacement').selectOption('LRU');
  await page.locator('#sequence').fill('');
  await expect(compare).toBeDisabled();
  await page.locator('#sequence').fill('0, 1, 0, 2, 0');
  await expect(compare).toBeEnabled();
  await compare.click();
  await expect(page.getByRole('heading', { name: 'Comparar FIFO e LRU' })).toBeFocused();
  const rows = page.locator('#policy-comparison-rows tr');
  await expect(rows).toHaveCount(5);
  await expect(rows.nth(3).locator('td')).toHaveText(['4', '2', 'Falta', '0', 'Falta', '1']);
  await expect(rows.nth(4).locator('td')).toHaveText(['5', '0', 'Falta', '1', 'Acerto', '—']);
  for (const [id, value] of Object.entries({ 'fifo-hits': '1', 'fifo-misses': '4', 'lru-hits': '2', 'lru-misses': '3' })) {
    await expect(page.locator('#' + id)).toHaveText(value);
  }
  await page.getByRole('button', { name: 'Voltar à configuração' }).click();
  await expect(compare).toBeFocused();
  for (const [id, value] of Object.entries({ bytesPerCell: '2', memoryCells: '8', cellsPerBlock: '1', cacheLines: '2', mapping: 'fully-associative', ways: '2', replacement: 'LRU', sequence: '0, 1, 0, 2, 0' })) {
    await expect(page.locator('#' + id)).toHaveValue(value);
  }
  await page.getByRole('button', { name: 'Iniciar simulação' }).click();
  await expect(page.locator('#sim-progress')).toHaveText('0 / 5');
  await expect(page.locator('#simulation-screen')).toBeVisible();
  for (let index = 0; index < 5; index++) await page.locator('#sim-next').click();
  await expect(page.locator('#sim-hits')).toHaveText('2');
  await expect(page.locator('#sim-misses')).toHaveText('3');
});

test('habilita comparação apenas para parâmetros e sequência válidos com mais de uma via', async ({ page }) => {
  await page.goto('/');
  const compare = page.locator('#compare-policies');
  await page.locator('#mapping').selectOption('set-associative');
  await page.locator('#ways').selectOption('2');
  await expect(compare).toBeEnabled();
  await page.locator('#ways').selectOption('1');
  await expect(compare).toBeDisabled();
  await page.locator('#ways').selectOption('2');
  await page.locator('#sequence').fill('999999');
  await expect(compare).toBeDisabled();
  await page.locator('#sequence').fill('0');
  await page.locator('#cacheLines').fill('3');
  await expect(compare).toBeDisabled();
  await page.locator('#cacheLines').fill('32');
  await expect(compare).toBeEnabled();
});
