import { test, expect } from '@playwright/test';
test('Trabalho tem nove cartões ilustrados no mesmo visual', async ({ page }) => {
  await page.goto('/trabalho/');
  await expect(page.locator('html')).toHaveAttribute('data-visual', 'e');
  await expect(page.locator('.catalogo-trabalho a img')).toHaveCount(9);
  await expect(page.getByText('em breve', { exact: true })).toHaveCount(0);
});
for (const [slug, campos, esperado] of [
  [
    'clt-vs-pj',
    { salario: '1200', nota: '2000', taxa: '10', custos: '100', beneficios: '100' },
    'R$ 2.600,00',
  ],
  ['horas-extras', { salario: '2200', diurnas: '10' }, 'R$ 175,00'],
  ['seguro-desemprego', { ultimo: '3000', meses: '24' }, 'R$ 10.835,00'],
  ['fgts', { saldo: '1000', salario: '2500', decimos: '1' }, 'R$ 3.600,00'],
  ['bolsa-estagio', { bolsa: '1200', pagos: '11', diaria: '10', viagens: '10' }, 'R$ 700,00'],
] as const)
  test(slug + ' calcula e limpa', async ({ page }) => {
    await page.goto('/trabalho/' + slug + '/');
    await page.locator('main astro-island:not([ssr])').first().waitFor({ state: 'attached' });
    for (const [id, v] of Object.entries(campos)) await page.locator('#' + id).fill(v);
    await page.getByRole('button', { name: 'Calcular', exact: true }).click();
    const resultado = page.getByRole('region', { name: 'Resultado', exact: true });
    await expect(resultado).toContainText(esperado);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
    await page.getByRole('button', { name: 'Limpar', exact: true }).click();
    await expect(resultado).not.toContainText(esperado);
  });
