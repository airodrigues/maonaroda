import { test, expect } from '@playwright/test';

const PAGINA = '/trabalho/ferias/';

// R$ 1.500,00: 20 dias = R$ 1.000,00; 1/3 = R$ 333,33; 10 dias vendidos = R$ 500,00 (1/3 dele R$ 166,67).
// Adiantar a 1ª parcela do 13º = metade do salário = R$ 750,00.
test('calcula férias, terço, venda e adiantamento do 13º', async ({ page }) => {
  await page.goto(PAGINA);
  await expect(page.getByLabel('Dias de férias', { exact: true })).toHaveValue('30');
  await expect(page.getByLabel('Dias para vender', { exact: true })).toHaveValue('0');
  await page.getByLabel('Salário bruto').fill('1500');
  await page.getByLabel('Dias de férias', { exact: true }).fill('20');
  await page.getByLabel('Dias para vender', { exact: true }).fill('10');

  const resultado = page.getByRole('region', { name: /resultado/i });
  await expect(resultado.getByText('Férias', { exact: true })).toBeVisible();
  await expect(resultado).toContainText('R$ 1.000,00');
  await expect(resultado).toContainText('1/3 constitucional');
  await expect(resultado).toContainText('R$ 333,33');
  await expect(resultado).toContainText('Abono pecuniário');
  await expect(resultado).toContainText('R$ 500,00');
  await expect(resultado).not.toContainText('Adiantamento');

  await page.getByLabel('Adiantar a 1ª parcela do 13º').check();
  await expect(resultado).toContainText('R$ 750,00');

  await page.getByLabel('Início das férias').fill('2026-03-01');
  await expect(resultado).toContainText('Pagamento até 27/02/2026');
  await expect(page).toHaveURL(/inicio=2026-03-01/);
  await expect(page).toHaveURL(/adiantar13=1/);
});

test('venda acima do permitido mostra erro e esconde o resultado', async ({ page }) => {
  await page.goto(`${PAGINA}?salario=1500`);
  await expect(page.getByRole('region', { name: /resultado/i })).toBeVisible();
  const dias = page.getByLabel('Dias de férias', { exact: true });
  const vender = page.getByLabel('Dias para vender', { exact: true });
  await dias.fill('25');
  await vender.fill('10');
  await expect(vender).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText('Dias de descanso e dias vendidos somam no máximo 30.')).toBeVisible();
  await expect(page.getByRole('region', { name: /resultado/i })).toHaveCount(0);
  await expect(dias).toHaveValue('25');
  await expect(vender).toHaveValue('10');
  await expect(page.getByLabel('Salário bruto')).toHaveValue('1.500,00');
});

test('link compartilhado preenche os campos', async ({ page }) => {
  await page.goto(`${PAGINA}?salario=1500&dias=20&vender=10`);
  await expect(page.getByLabel('Salário bruto')).toHaveValue('1.500,00');
  await expect(page.getByLabel('Dias de férias', { exact: true })).toHaveValue('20');
  await expect(page.getByLabel('Dias para vender', { exact: true })).toHaveValue('10');
  await expect(page.getByRole('region', { name: /resultado/i })).toContainText('R$ 333,33');
});

test('estrutura da página', async ({ page }) => {
  await page.goto(PAGINA);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Como calculamos' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Perguntas frequentes' })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://maonarodaweb.com.br/trabalho/ferias/');
});

test('sem rolagem horizontal e com alvos de toque de 44 px', async ({ page }) => {
  await page.goto(`${PAGINA}?salario=6000&dias=20&vender=10&adiantar13=1&dependentes=1&adicionais=300&inicio=2026-03-01`);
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
