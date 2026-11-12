import { test, expect } from '@playwright/test';

// A vitrine só existe no build de teste (VITRINE=1). Ela mostra os componentes duas vezes,
// no tema claro e no escuro; os testes usam a cópia clara.
test.beforeEach(async ({ page }) => {
  await page.goto('/dev/componentes/');
  await expect(page.locator('#vitrine-claro [data-pronto]')).toBeAttached();
});

test('campo de moeda formata ao sair e nunca mostra NaN', async ({ page }) => {
  const vitrine = page.locator('#vitrine-claro');
  const campo = vitrine.getByLabel('Salário bruto');

  await campo.fill('5000,5');
  await campo.blur();
  await expect(campo).toHaveValue('5.000,50');
  await expect(vitrine.getByTestId('eco-moeda')).toHaveText('500050');

  await campo.fill('abc');
  await campo.blur();
  await expect(campo).toHaveValue('');
  await expect(vitrine.getByTestId('eco-moeda')).toHaveText('vazio');
  await expect(page.locator('body')).not.toContainText('NaN');

  await campo.fill('99999999999');
  await campo.blur();
  await expect(vitrine.getByText('Valor acima do limite de R$ 10 milhões')).toBeVisible();
  await expect(campo).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('body')).not.toContainText('NaN');
});

test('campo numérico respeita mínimo e máximo nos botões', async ({ page }) => {
  const vitrine = page.locator('#vitrine-claro');
  const campo = vitrine.getByLabel('Dependentes', { exact: true });
  const menos = vitrine.getByRole('button', { name: 'Diminuir Dependentes' });
  const mais = vitrine.getByRole('button', { name: 'Aumentar Dependentes' });

  await expect(campo).toHaveValue('0');
  await expect(menos).toBeDisabled();
  for (let i = 0; i < 3; i++) await mais.click();
  await expect(campo).toHaveValue('3');
  await expect(mais).toBeDisabled();
  await menos.click();
  await expect(campo).toHaveValue('2');
});

test('seletor troca a opção e o resultado acompanha', async ({ page }) => {
  const vitrine = page.locator('#vitrine-claro');
  await vitrine.getByText('Pedido de demissão').click();
  await expect(vitrine.getByRole('radio', { name: 'Pedido de demissão' })).toBeChecked();
  await expect(vitrine.getByTestId('eco-opcao')).toHaveText('pedido');
});

test('todo campo tem nome acessível e é alcançável por Tab', async ({ page }) => {
  const semNome = await page.locator('#vitrine-claro').evaluate((raiz) =>
    [...raiz.querySelectorAll<HTMLInputElement | HTMLButtonElement>('input, button')]
      .filter((el) => {
        const rotulos = 'labels' in el && el.labels ? el.labels.length : 0;
        return rotulos === 0 && !el.getAttribute('aria-label') && !el.textContent?.trim();
      })
      .map((el) => el.outerHTML.slice(0, 80)),
  );
  expect(semNome).toEqual([]);

  const esperados = await page
    .locator('#vitrine-claro')
    .evaluate((raiz) =>
      [...raiz.querySelectorAll<HTMLInputElement>('input:not([type=radio])')].map((el) => el.id),
    );
  expect(esperados.length).toBeGreaterThanOrEqual(4);
  const focados = new Set<string>();
  await page.locator('#vitrine-claro').evaluate((raiz) => (raiz.querySelector('input') as HTMLElement).focus());
  for (let i = 0; i < 40; i++) {
    focados.add(await page.evaluate(() => document.activeElement?.id ?? ''));
    await page.keyboard.press('Tab');
  }
  for (const id of esperados) expect(focados, `campo ${id} não recebeu foco`).toContain(id);
});

test('alvos de toque têm pelo menos 44 px de altura', async ({ page }) => {
  const pequenos = await page.locator('main').evaluate((raiz) =>
    [...raiz.querySelectorAll<HTMLElement>('button, a, input:not(.sr-only), label[data-alvo]')]
      .map((el) => ({ el, caixa: el.getBoundingClientRect() }))
      .filter(({ caixa }) => caixa.width > 0 && caixa.height < 44)
      .map(({ el, caixa }) => `${el.tagName} "${(el.textContent ?? '').trim().slice(0, 30)}" ${Math.round(caixa.height)}px`),
  );
  expect(pequenos).toEqual([]);
});

test('vitrine não tem rolagem horizontal', async ({ page }) => {
  const sobra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(sobra).toBeLessThanOrEqual(0);
});
