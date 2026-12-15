import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
async function abrir(page: Page, slug: string) {
  await page.goto('/documentos/' + slug + '/');
  await page.locator('.documentos astro-island:not([ssr])').first().waitFor({ state: 'attached' });
  const pedidos: string[] = [];
  page.on('request', (r) => {
    if (
      r.method() !== 'GET' ||
      r.resourceType() === 'fetch' ||
      r.resourceType() === 'xhr' ||
      r.url().includes('?')
    )
      pedidos.push(r.url());
  });
  return pedidos;
}
test('busca do conversor', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('combobox').fill('ofx');
  await page.getByRole('option', { name: /OFX/i }).click();
  await expect(page).toHaveURL(/documentos\/ofx-para-excel\/$/);
});
for (const tipo of ['cpf', 'cnpj', 'pis-pasep', 'cnh', 'inscricao-estadual'])
  test(tipo + ' gera e confere lote local', async ({ page }) => {
    const pedidos = await abrir(page, tipo);
    const raiz = page.locator('.documentos');
    await raiz.getByText('Em lote', { exact: true }).click();
    await raiz.getByLabel('Quantidade').fill('3');
    await raiz.getByText('Gerar lote').click();
    const download = page.waitForEvent('download');
    await raiz.getByText('JSON', { exact: true }).click();
    const dados = JSON.parse(await readFile(await (await download).path(), 'utf8'));
    expect(dados).toHaveLength(3);
    await raiz.getByLabel('Operação').selectOption('validar');
    await raiz
      .locator('textarea')
      .fill(dados.map((r: { numero: string }) => r.numero).join('\n') + '\nERRADO');
    await raiz.getByText('Validar lote').click();
    await expect(raiz).toContainText('3 válidos');
    await expect(raiz).toContainText('4. ERRADO');
    await raiz.getByText('Limpar dados').click();
    await expect(raiz.locator('textarea')).toHaveValue('');
    expect(pedidos).toEqual([]);
  });
test('chave de CT-e alfanumérica', async ({ page }) => {
  const pedidos = await abrir(page, 'chave-nfe');
  await page.getByLabel('Chave de acesso').fill('35261212ABC34501DE35570010000000011000000008');
  await page.getByText('Ler chave', { exact: true }).click();
  await expect(page.locator('.resumo-mei')).toContainText('12.ABC.345/01DE-35');
  expect(pedidos).toEqual([]);
});
test('extrato local com downloads', async ({ page }) => {
  const pedidos = await abrir(page, 'ofx-para-excel');
  await page
    .locator('input[type=file]')
    .setInputFiles({
      name: 'teste.ofx',
      mimeType: 'application/x-ofx',
      buffer: Buffer.from(
        '<OFX><STMTRS><CURDEF>BRL<BANKACCTFROM><ACCTID>00045</BANKACCTFROM><BANKTRANLIST><STMTTRN><DTPOSTED>20261001<TRNAMT>-152.30<MEMO>Café</STMTTRN></BANKTRANLIST></STMTRS></OFX>',
      ),
    });
  await expect(page.locator('.resumo-mei')).toContainText('152,30');
  for (const formato of ['Excel', 'CSV']) {
    const d = page.waitForEvent('download');
    await page.locator('.documentos').getByText(formato, { exact: true }).click();
    const arquivo = await readFile(await (await d).path());
    if (formato === 'Excel') expect(arquivo.subarray(0, 2).toString()).toBe('PK');
    else expect(arquivo.toString()).toContain('"Café";"-152,30"');
  }
  expect(pedidos).toEqual([]);
});
