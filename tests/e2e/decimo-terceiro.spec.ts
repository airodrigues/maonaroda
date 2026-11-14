import { test, expect } from '@playwright/test';

const PAGINA = '/trabalho/decimo-terceiro/';

// R$ 3.000,00 × 6/12 = R$ 1.500,00. INSS 7,5% = R$ 112,50. IR: simplificado (R$ 607,20) > INSS,
// base R$ 892,80, isento. 2ª parcela = 1.500 − 750 − 112,50 = R$ 637,50. Total líquido R$ 1.387,50.
test('calcula parcelas, descontos e prazos', async ({ page }) => {
  await page.goto(PAGINA);
  await expect(page.getByLabel('Meses trabalhados no ano', { exact: true })).toHaveValue('12');
  await page.getByLabel('Salário bruto').fill('3000');
  const meses = page.getByLabel('Meses trabalhados no ano', { exact: true });
  await meses.fill('6');
  const resultado = page.getByRole('region', { name: /resultado/i });
  await expect(resultado).toContainText('1ª parcela');
  await expect(resultado).toContainText('R$ 750,00');
  await expect(resultado).toContainText('2ª parcela');
  await expect(resultado).toContainText('R$ 637,50');
  await expect(resultado).toContainText('Total líquido');
  await expect(resultado).toContainText('R$ 1.387,50');
  await expect(resultado).toContainText('30 de novembro');
  await expect(resultado).toContainText('20 de dezembro');
  await expect(page).toHaveURL(/salario=3000/);
  await expect(page).toHaveURL(/meses=6/);
});

test('meses não passa de 12', async ({ page }) => {
  await page.goto(PAGINA);
  const meses = page.getByLabel('Meses trabalhados no ano', { exact: true });
  await meses.fill('13');
  await expect(meses).toHaveValue('12');
  await expect(page.getByRole('button', { name: 'Aumentar Meses trabalhados no ano' })).toBeDisabled();
});

test('link compartilhado preenche os campos', async ({ page }) => {
  await page.goto(`${PAGINA}?salario=3000&meses=6`);
  await expect(page.getByLabel('Salário bruto')).toHaveValue('3.000,00');
  await expect(page.getByLabel('Meses trabalhados no ano', { exact: true })).toHaveValue('6');
  await expect(page.getByRole('region', { name: /resultado/i })).toContainText('R$ 750,00');
});

test('estrutura da página', async ({ page }) => {
  await page.goto(PAGINA);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Como calculamos' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Perguntas frequentes' })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://maonarodaweb.com.br/trabalho/decimo-terceiro/');
});

test('sem rolagem horizontal e com alvos de toque de 44 px', async ({ page }) => {
  await page.goto(`${PAGINA}?salario=8000&meses=9&dependentes=1&adicionais=500`);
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
