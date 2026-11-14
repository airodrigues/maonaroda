import { test, expect } from '@playwright/test';

test('calcula enquanto digita e detalha', async ({ page }) => {
  await page.goto('/trabalho/salario-liquido/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByLabel('Salário bruto').fill('5000');
  const resultado = page.getByRole('region', { name: /resultado/i });
  await expect(resultado).toContainText('R$');
  await expect(resultado).toContainText('INSS');
  await expect(resultado).toContainText('Imposto de Renda');
  await expect(page).toHaveURL(/bruto=5000/);
});

test('vazio e zero não mostram resultado nem erro', async ({ page }) => {
  await page.goto('/trabalho/salario-liquido/');
  await expect(page.getByRole('region', { name: /resultado/i })).toHaveCount(0);
  await page.getByLabel('Salário bruto').fill('0');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText('NaN');
});

test('link compartilhado preenche; lixo é ignorado', async ({ page }) => {
  await page.goto('/trabalho/salario-liquido/?bruto=6000&dependentes=2');
  await expect(page.getByLabel('Salário bruto')).toHaveValue('6.000,00');
  await page.goto('/trabalho/salario-liquido/?bruto=1e30&dependentes=-3');
  await expect(page.getByLabel('Salário bruto')).toHaveValue('');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('descontos acima do bruto mostram R$ 0,00 e explicação', async ({ page }) => {
  await page.goto('/trabalho/salario-liquido/?bruto=2000&outros=9000');
  await expect(page.getByRole('region', { name: /resultado/i })).toContainText('R$ 0,00');
  await expect(page.getByText(/descontos .* maiores que o salário/i)).toBeVisible();
});

// Valores da tabela de casos de referência (docs/regras-legais-2026.md, seção 4).
test('R$ 6.000,00: deduções legais e redução de 2026 aparecem no detalhe', async ({ page }) => {
  await page.goto('/trabalho/salario-liquido/?bruto=6000');
  const resultado = page.getByRole('region', { name: /resultado/i });
  await expect(resultado).toContainText('R$ 4.973,39');
  await expect(resultado).toContainText('R$ 641,51');
  await expect(resultado).toContainText('R$ 385,10');
  await expect(resultado).toContainText(/deduções legais/i);
  await expect(resultado).toContainText('R$ 179,75');
});

test('estrutura da página', async ({ page }) => {
  await page.goto('/trabalho/salario-liquido/');
  await expect(page.getByRole('navigation', { name: 'Trilha' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Como calculamos' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Perguntas frequentes' })).toBeVisible();
  expect(await page.locator('script[type="application/ld+json"]').count()).toBeGreaterThanOrEqual(3);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://maonarodaweb.com.br/trabalho/salario-liquido/');
});

test('computador: resultado ao lado do formulário', async ({ page, viewport }) => {
  test.skip(viewport!.width < 1024);
  await page.goto('/trabalho/salario-liquido/?bruto=5000');
  const form = await page.getByLabel('Salário bruto').boundingBox();
  const res = await page.getByRole('region', { name: /resultado/i }).boundingBox();
  expect(res!.x).toBeGreaterThan(form!.x + form!.width - 1);
});

test('sem rolagem horizontal e com alvos de toque de 44 px', async ({ page }) => {
  await page.goto('/trabalho/salario-liquido/?bruto=6000&dependentes=1&pensao=300&outros=150');
  await expect(page.getByRole('region', { name: /resultado/i })).toBeVisible();
  const sobra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(sobra).toBeLessThanOrEqual(0);
  const pequenos = await page.locator('main').evaluate((raiz) =>
    [...raiz.querySelectorAll<HTMLElement>('button, input:not(.sr-only), summary, label[data-alvo]')]
      .map((el) => ({ el, caixa: el.getBoundingClientRect() }))
      .filter(({ caixa }) => caixa.width > 0 && caixa.height < 44)
      .map(({ el, caixa }) => `${el.tagName} "${(el.textContent ?? '').trim().slice(0, 30)}" ${Math.round(caixa.height)}px`),
  );
  expect(pequenos).toEqual([]);
});
