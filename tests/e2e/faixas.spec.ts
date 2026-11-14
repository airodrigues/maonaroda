import { test, expect } from '@playwright/test';

const ANO = '2026';

test('página de R$ 5.000 vem pronta', async ({ page }) => {
  await page.goto('/trabalho/salario-liquido/5000/');
  const h1 = page.getByRole('heading', { level: 1 });
  await expect(h1).toContainText('R$ 5.000');
  await expect(h1).toContainText(ANO);
  await expect(page.getByLabel('Salário bruto')).toHaveValue('5.000,00');
  await expect(page.getByRole('region', { name: /resultado/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /R\$ 4\.500/ })).toHaveAttribute('href', '/trabalho/salario-liquido/4500/');
  await expect(page.getByRole('link', { name: /R\$ 5\.500/ })).toHaveAttribute('href', '/trabalho/salario-liquido/5500/');
  await expect(page.getByRole('heading', { name: 'No ano' })).toBeVisible();
  const ano = page.getByRole('region', { name: 'No ano' });
  await expect(ano).toContainText('13º');
  await expect(ano).toContainText('Férias');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://maonarodaweb.com.br/trabalho/salario-liquido/5000/',
  );
  const titulo5000 = await page.title();
  await page.goto('/trabalho/salario-liquido/3000/');
  expect(await page.title()).not.toBe(titulo5000);
});

// R$ 5.000,00 em 2026 (docs/regras-legais-2026.md, seção 4): INSS R$ 501,51, IR zerado, líquido R$ 4.498,49.
test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('a tabela de descontos já está no HTML', async ({ page }) => {
    await page.goto('/trabalho/salario-liquido/5000/');
    const tabela = page.getByRole('table', { name: /descontos/i });
    await expect(tabela).toBeVisible();
    await expect(tabela).toContainText('R$ 501,51');
    await expect(tabela).toContainText('R$ 4.498,49');
  });
});

test('salário mínimo', async ({ page }) => {
  await page.goto('/trabalho/salario-liquido/salario-minimo/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('salário mínimo');
});

test('a calculadora lista todas as faixas', async ({ page }) => {
  await page.goto('/trabalho/salario-liquido/');
  const faixas = page.getByRole('navigation', { name: /faixa/i });
  await expect(faixas.getByRole('link')).toHaveCount(29);
  await expect(faixas.getByRole('link', { name: 'R$ 20.000' })).toHaveAttribute('href', '/trabalho/salario-liquido/20000/');
});
