import { test, expect, type Page } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';

async function abrir(page: Page, slug: string) {
  await page.goto('/financas/' + slug + '/');
  await page.locator('astro-island:not([ssr])').first().waitFor({ state: 'attached' });
}

test('catálogo e busca de Finanças', async ({ page }) => {
  await page.goto('/financas/');
  await expect(page.locator('main a[href^="/financas/"]')).toHaveCount(8);
  await page.goto('/');
  await page.getByRole('combobox').fill('churrasco');
  await page.getByRole('option', { name: /churrasco/i }).click();
  await expect(page).toHaveURL(/financas\/churrasco\/$/);
});
test('combustível, variação, energia e churrasco', async ({ page }) => {
  const campo = (nome: string) => page.getByLabel(nome).first();
  const resumo = page.locator('.resumo-mei');
  await abrir(page, 'alcool-ou-gasolina');
  await campo('Etanol (R$').fill('4,50');
  await campo('Gasolina (R$').fill('6');
  await expect(resumo.locator('strong')).toHaveText('Gasolina');
  await page.locator('select').selectOption({ index: 1 });
  await campo('Etanol (km/l)').fill('9');
  await campo('Gasolina (km/l)').fill('12');
  await expect(resumo).toContainText('Empate');
  await abrir(page, 'porcentagem');
  await page.locator('select').selectOption('variacao');
  await campo('Valor inicial').fill('80');
  await campo('Valor final').fill('100');
  await expect(resumo).toContainText('25%');
  await abrir(page, 'consumo-de-energia');
  await campo('Tarifa').fill('0,850000');
  await campo('Potência').fill('1000');
  await campo('Horas').fill('0');
  await campo('Minutos').fill('30');
  await campo('Dias no mês').fill('20');
  await expect(resumo).toContainText('8,50');
  await page.getByText('Adicionar aparelho').click();
  await page.getByText('Remover aparelho 2').click();
  await expect(resumo).toContainText('10 kWh');
  await abrir(page, 'churrasco');
  await campo('Adultos').fill('0');
  await expect(resumo).not.toContainText('Cerveja');
  await page.locator('summary').first().click();
  await campo('Preço por embalagem').fill('35');
  await expect(resumo).toContainText('35,00');
  await expect(resumo.locator('a')).toHaveAttribute('href', /^https:\/\/wa.me\//);
});
test('dias úteis, feriado local e aluguel', async ({ page }) => {
  await abrir(page, 'dias-uteis');
  await page.getByLabel('Data inicial', { exact: true }).fill('2026-11-19');
  await page.getByLabel('Data final', { exact: true }).fill('2026-11-23');
  const resumo = page.locator('.resumo-mei');
  await expect(resumo.locator('strong')).toHaveText('1');
  await page.getByLabel('Feriado local').fill('2026-11-23');
  await page.getByText('Adicionar data').click();
  await expect(resumo.locator('strong')).toHaveText('0');
  await abrir(page, 'reajuste-de-aluguel');
  await page.getByLabel('Aluguel atual').fill('2000');
  await page.locator('select').first().selectOption('manual');
  await page.getByLabel('Reajuste (%)').fill('-2');
  await expect(resumo).toContainText('1.960,00');
});
for (const slug of ['juros-compostos', 'financiamento']) {
  test(slug + ' com PDF e Excel', async ({ page }) => {
    await abrir(page, slug);
    const resumo = page.locator('.resumo-mei');
    if (slug === 'juros-compostos') {
      await page.getByLabel('Capital inicial').fill('1000');
      await page.getByLabel('Aporte mensal').fill('100');
      await page.getByLabel('Prazo em meses').fill('2');
      await expect(resumo).toContainText('1.221,10');
    } else {
      await page.getByLabel('Valor do bem').fill('1200');
      await page.getByLabel('Taxa efetiva').fill('0');
      await page.getByLabel('Prazo em meses').fill('12');
      await page.getByText('Adicionar pagamento').click();
      await page.getByLabel('Valor extra').fill('200');
      await expect(resumo).toContainText('10 parcelas');
      await page.getByLabel('Tabela para visualizar').selectOption({ label: 'Price' });
    }
    await expect(page.locator('.relatorio tbody tr')).toHaveCount(slug === 'juros-compostos' ? 2 : 10);
    for (const formato of ['PDF', 'Excel']) {
      const arquivo = page.waitForEvent('download', { timeout: 12000 });
      await page.getByText('Baixar ' + formato).click();
      const stream = await (await arquivo).createReadStream();
      const partes: Buffer[] = [];
      for await (const parte of stream) partes.push(parte);
      const bytes = Buffer.concat(partes);
      if (formato === 'PDF') expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
      else expect(bytes.toString('latin1')).toContain('xl/worksheets/sheet1.xml');
    }
  });
}
