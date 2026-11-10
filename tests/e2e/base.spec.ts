import { test, expect } from '@playwright/test';

test('cabeçalho, rodapé e tema', async ({ page }) => {
  await page.goto('/');
  for (const nome of ['Trabalho e CLT', 'MEI e negócios', 'Finanças do dia a dia', 'Documentos e fiscal'])
    await expect(page.getByRole('contentinfo').getByRole('link', { name: nome })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Pular para o conteúdo' })).toBeAttached();
  await page.getByRole('button', { name: /tema/i }).click();
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');
});

test('tema segue o sistema na primeira visita', async ({ browser }) => {
  const ctx = await browser.newContext({ colorScheme: 'dark' });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');
  await ctx.close();
});

test('menu no celular abre e fecha', async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto('/');
  const link = page.getByRole('navigation').getByRole('link', { name: 'Trabalho e CLT' });
  await expect(link).toBeHidden();
  await page.getByRole('button', { name: 'Abrir menu' }).click();
  await expect(link).toBeVisible();
  await page.getByRole('button', { name: 'Fechar menu' }).click();
  await expect(link).toBeHidden();
});
