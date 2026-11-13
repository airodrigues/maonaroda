import { test, expect } from '@playwright/test';

test('home: busca leva à ferramenta', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const busca = page.getByRole('combobox', { name: 'O que você precisa calcular?' });
  await busca.fill('rescisao');
  const lista = page.getByRole('listbox');
  await expect(lista.getByRole('option', { name: /rescisão/i })).toBeVisible();
  await busca.press('Enter');
  await expect(page).toHaveURL(/\/trabalho\/rescisao\/$/);
});

test('home: setas escolhem o resultado', async ({ page }) => {
  await page.goto('/');
  const busca = page.getByRole('combobox', { name: 'O que você precisa calcular?' });
  await busca.fill('calculadora');
  await expect(page.getByRole('option')).not.toHaveCount(0);
  await busca.press('ArrowDown');
  await busca.press('ArrowDown');
  const ativo = await busca.getAttribute('aria-activedescendant');
  expect(ativo).toBeTruthy();
  await expect(page.locator(`#${ativo}`)).toHaveAttribute('aria-selected', 'true');
});

test('home: sem resultado sugere as mais usadas', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('combobox', { name: 'O que você precisa calcular?' }).fill('zzzz');
  await expect(page.getByText('Nada encontrado. Veja as mais usadas:')).toBeVisible();
  await expect(page.getByRole('listbox').getByRole('option')).not.toHaveCount(0);
});

test('home: mais usadas e por assunto', async ({ page }) => {
  await page.goto('/');
  const maisUsadas = page.getByRole('region', { name: 'Mais usadas' });
  const cartoes = maisUsadas.getByRole('link');
  await expect(cartoes).toHaveCount(3);
  const [primeiro, segundo] = [await cartoes.nth(0).boundingBox(), await cartoes.nth(1).boundingBox()];
  expect(primeiro!.width * primeiro!.height).toBeGreaterThan(segundo!.width * segundo!.height);

  const assuntos = page.getByRole('region', { name: 'Por assunto' });
  await expect(assuntos.getByRole('link')).toHaveCount(4);
  await expect(assuntos.getByRole('link', { name: /Trabalho e CLT/ })).toContainText('4 ferramentas');
});

test('página de assunto com ferramentas publicadas', async ({ page }) => {
  await page.goto('/trabalho/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Trabalho e CLT');
  for (const nome of ['salário líquido', 'décimo terceiro', 'férias', 'rescisão']) {
    await expect(page.locator('main').getByRole('link', { name: new RegExp(`Calculadora de ${nome}`, 'i') })).toBeVisible();
  }
  const emBreve = page.locator('main').getByText('em breve', { exact: true });
  expect(await emBreve.count()).toBeGreaterThan(0);
  await expect(page.locator('main a', { hasText: 'em breve' })).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
});

test('página de assunto sem ferramenta publicada fica fora do índice', async ({ page }) => {
  const resposta = await page.goto('/mei/');
  expect(resposta?.status()).toBe(200);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('MEI e negócios');
  await expect(page.locator('main a[href^="/mei/"]')).toHaveCount(0);
});

test('404 mostra a busca', async ({ page }) => {
  const resposta = await page.goto('/nao-existe-mesmo/');
  expect(resposta?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'O que você precisa calcular?' })).toBeVisible();
});

test('home sem rolagem horizontal e com alvos de toque de 44 px', async ({ page }) => {
  await page.goto('/');
  const sobra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(sobra).toBeLessThanOrEqual(0);
  const pequenos = await page.locator('main').evaluate((raiz) =>
    [...raiz.querySelectorAll<HTMLElement>('button, input, main a')]
      .map((el) => ({ el, caixa: el.getBoundingClientRect() }))
      .filter(({ caixa }) => caixa.width > 0 && caixa.height < 44)
      .map(({ el, caixa }) => `${el.tagName} "${(el.textContent ?? '').trim().slice(0, 30)}" ${Math.round(caixa.height)}px`),
  );
  expect(pequenos).toEqual([]);
});
