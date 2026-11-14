import { test, expect, type Page } from '@playwright/test';

const PAGINA = '/trabalho/rescisao/';

async function preencherBase(page: Page) {
  await page.getByLabel('Salário bruto').fill('3000');
  await page.getByLabel('Data de admissão').fill('2024-03-01');
  await page.getByLabel('Data de desligamento').fill('2026-03-15');
}

const empresa = (page: Page) => page.getByRole('region', { name: 'Você recebe da empresa' });
const fgts = (page: Page) => page.getByRole('region', { name: 'FGTS' });

// 2 anos completos: aviso de 30 + 2 × 3 = 36 dias = R$ 3.000,00 ÷ 30 × 36 = R$ 3.600,00. Multa: 40% de R$ 6.000,00.
test('sem justa causa com aviso indenizado', async ({ page }) => {
  await page.goto(PAGINA);
  await preencherBase(page);
  await page.getByRole('radio', { name: 'Demissão sem justa causa' }).check();
  await page.getByRole('radio', { name: 'Indenizado' }).check();
  await page.getByLabel('Saldo do FGTS').fill('6000');

  await expect(empresa(page)).toContainText('Aviso prévio indenizado (36 dias)');
  await expect(empresa(page)).toContainText('R$ 3.600,00');
  await expect(fgts(page)).toContainText('Multa de 40% do FGTS');
  await expect(fgts(page)).toContainText('R$ 2.400,00');
  await expect(page.getByText(/você tem direito ao seguro-desemprego/i)).toBeVisible();
});

test('pedido de demissão tira o aviso indenizado e a multa', async ({ page }) => {
  await page.goto(PAGINA);
  await preencherBase(page);
  await page.getByRole('radio', { name: 'Indenizado' }).check();
  await page.getByLabel('Saldo do FGTS').fill('6000');
  await page.getByRole('radio', { name: 'Pedido de demissão' }).check();

  await expect(page.getByRole('radio', { name: 'Indenizado' })).toHaveCount(0);
  await expect(page.getByRole('radio', { name: 'Trabalhado' })).toBeChecked();
  await expect(empresa(page)).toContainText('Não existe aviso prévio indenizado no pedido de demissão.');
  await expect(fgts(page)).toContainText('Multa do FGTS');
  await expect(fgts(page)).toContainText('R$ 0,00');
  await expect(page.getByText(/você tem direito ao seguro-desemprego/i)).toHaveCount(0);
});

test('pedido de demissão sem cumprir o aviso pode zerar o acerto', async ({ page }) => {
  await page.goto(PAGINA);
  await preencherBase(page);
  await page.getByRole('radio', { name: 'Pedido de demissão' }).check();
  await page.getByRole('radio', { name: 'Não cumprido' }).check();
  await expect(empresa(page)).toContainText('Desconto do aviso prévio não cumprido');
  await expect(empresa(page).getByText('R$ 0,00').first()).toBeVisible();
  await expect(page.getByText(/descontos .* maiores que as verbas/i)).toBeVisible();
});

test('sem saldo do FGTS informado, o saldo é estimado', async ({ page }) => {
  await page.goto(PAGINA);
  await preencherBase(page);
  await expect(fgts(page)).toContainText('estimativa');
});

test('saída antes da admissão mostra erro e esconde o resultado', async ({ page }) => {
  await page.goto(PAGINA);
  await page.getByLabel('Salário bruto').fill('3000');
  await page.getByLabel('Data de admissão').fill('2026-03-15');
  await page.getByLabel('Data de desligamento').fill('2024-03-01');
  const desligamento = page.getByLabel('Data de desligamento');
  await expect(desligamento).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText('A saída não pode ser antes da admissão.')).toBeVisible();
  await expect(empresa(page)).toHaveCount(0);
  await expect(desligamento).toHaveValue('2024-03-01');
  await expect(page.getByLabel('Salário bruto')).toHaveValue('3.000,00');
});

test('link com todos os parâmetros preenche tudo', async ({ page }) => {
  await page.goto(
    `${PAGINA}?salario=3000&admissao=2024-03-01&desligamento=2026-03-15&motivo=acordo&aviso=indenizado&vencidas=1&fgts=6000&dependentes=2`,
  );
  await expect(page.getByLabel('Salário bruto')).toHaveValue('3.000,00');
  await expect(page.getByLabel('Data de admissão')).toHaveValue('2024-03-01');
  await expect(page.getByLabel('Data de desligamento')).toHaveValue('2026-03-15');
  await expect(page.getByRole('radio', { name: 'Acordo entre as partes' })).toBeChecked();
  await expect(page.getByRole('radio', { name: 'Indenizado' })).toBeChecked();
  await expect(page.getByLabel('Tenho férias vencidas')).toBeChecked();
  await expect(page.getByLabel('Saldo do FGTS')).toHaveValue('6.000,00');
  await expect(page.getByLabel('Dependentes', { exact: true })).toHaveValue('2');
  // Acordo: metade do aviso (R$ 1.800,00) e multa de 20% (R$ 1.200,00).
  await expect(empresa(page)).toContainText('R$ 1.800,00');
  await expect(fgts(page)).toContainText('Multa de 20% do FGTS');
  await expect(fgts(page)).toContainText('R$ 1.200,00');
});

test('estrutura da página', async ({ page }) => {
  await page.goto(PAGINA);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Como calculamos' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Perguntas frequentes' })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://maonarodaweb.com.br/trabalho/rescisao/');
});

test('sem rolagem horizontal e com alvos de toque de 44 px', async ({ page }) => {
  await page.goto(`${PAGINA}?salario=3000&admissao=2024-03-01&desligamento=2026-03-15&aviso=indenizado&vencidas=1`);
  await expect(empresa(page)).toBeVisible();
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

// 20 anos de casa, saída em 10/11/2026: aviso de 90 dias termina em 08/02/2027.
test('aviso que entra no ano seguinte mostra os dois 13º', async ({ page }) => {
  await page.goto(`${PAGINA}?salario=3000&admissao=2006-01-02&desligamento=2026-11-10&aviso=indenizado`);
  await expect(empresa(page)).toContainText('13º salário de 2026');
  await expect(empresa(page)).toContainText('R$ 3.000,00');
  await expect(empresa(page)).toContainText('13º proporcional de 2027');
  await expect(empresa(page)).toContainText('R$ 250,00');
  await expect(empresa(page)).toContainText('1ª parcela do 13º');
});

// 2 anos de casa: aviso de 36 dias, 30 trabalhados e 6 indenizados = R$ 3.000,00 ÷ 30 × 6.
test('aviso trabalhado indeniza os dias além dos 30', async ({ page }) => {
  await page.goto(`${PAGINA}?salario=3000&admissao=2024-03-01&desligamento=2026-03-15`);
  await expect(page.getByRole('radio', { name: 'Trabalhado' })).toBeChecked();
  await expect(empresa(page)).toContainText('Aviso prévio indenizado (6 dias)');
  await expect(empresa(page)).toContainText('R$ 600,00');
  await expect(empresa(page)).toContainText('você trabalha 30 e os outros 6');
});

test('saída no último dia de fevereiro paga o mês fechado', async ({ page }) => {
  await page.goto(`${PAGINA}?salario=3000&admissao=2024-03-01&desligamento=2026-02-28&motivo=pedido`);
  await expect(empresa(page).getByText('Saldo de salário').locator('xpath=../..')).toContainText('R$ 3.000,00');
});
