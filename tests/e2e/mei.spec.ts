import { expect, test } from '@playwright/test';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';
import { PDFDocument } from 'pdf-lib';
test('MEI, sete destinos e busca', async ({ page }) => {
  await page.goto('/mei/');
  await expect(page.locator('main a[href^="/mei/"]')).toHaveCount(7);
  await page.goto('/');
  await page.getByRole('combobox').fill('pix');
  await page.getByRole('option', { name: /QR Code Pix/ }).click();
  await expect(page).toHaveURL(/mei\/qr-code-pix\/$/);
});
test('preço, custo, limite, tributos e link', async ({ page }) => {
  const campo = (nome: string) => page.getByLabel(nome).first();
  const resultado = page.locator('.resumo-mei');
  await page.goto('/mei/precificacao/');
  await campo('Custo unitário').fill('70');
  await campo('Cartão').fill('10');
  await campo('Margem desejada').fill('20');
  await expect(resultado).toContainText('100,00');
  await campo('Margem desejada').fill('90');
  await expect(resultado).toContainText('menor que 100');
  await page.goto('/mei/custo-de-funcionario/');
  await campo('Salário mensal').fill('1800');
  await campo('Benefícios').fill('100');
  await expect(resultado).toContainText('27.840,00');
  await page.goto('/mei/limite-mei/');
  await campo('Janeiro (R$)').fill('81001');
  await expect(resultado).toContainText('Excesso');
  await page.goto('/mei/retencao-de-impostos/');
  await campo('Valor bruto').fill('1000');
  await page.getByRole('checkbox', { name: 'ISS', exact: true }).check();
  await campo('Alíquota de ISS').fill('5');
  await expect(resultado).toContainText('950,00');
  await page.goto('/mei/link-whatsapp/');
  await campo('Telefone').fill('11912345678');
  await campo('Mensagem').fill('Olá & +');
  await expect(resultado.locator('a')).toHaveAttribute(
    'href',
    'https://wa.me/5511912345678?text=Ol%C3%A1%20%26%20%2B',
  );
});
test('PNG Pix decodifica para a sequência exibida', async ({ page }) => {
  await page.goto('/mei/qr-code-pix/');
  await page.getByLabel('Chave Pix', { exact: true }).fill('teste@example.org');
  await page.getByLabel('Nome do recebedor').fill('José');
  await page.getByLabel('Cidade').fill('São Paulo');
  const imagem = page.locator('.resumo-mei img');
  await expect(imagem).toBeVisible();
  const png = PNG.sync.read(Buffer.from((await imagem.getAttribute('src'))!.split(',')[1]!, 'base64'));
  expect(jsQR(new Uint8ClampedArray(png.data), png.width, png.height)?.data).toBe(
    await page.getByLabel('Pix Copia e Cola').inputValue(),
  );
});
test('recibo com assinatura e PDF', async ({ page }) => {
  await page.goto('/mei/recibo/');
  for (const [nome, valor] of Object.entries({
    'Quem pagou': 'José',
    'Quem recebeu': 'Ana',
    'Valor recebido': '100,20',
    'Referente a': 'Serviço',
    Cidade: 'São Paulo',
  }))
    await page.getByLabel(nome).first().fill(valor);
  const area = await page.locator('canvas').boundingBox();
  await page.mouse.move(area!.x + 15, area!.y + 30);
  await page.mouse.down();
  await page.mouse.move(area!.x + 110, area!.y + 65, { steps: 10 });
  await page.mouse.up();
  const arquivo = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Baixar PDF' }).click();
  const dados = await (await arquivo).createReadStream();
  const partes: Buffer[] = [];
  for await (const parte of dados) partes.push(parte);
  expect((await PDFDocument.load(Buffer.concat(partes))).getPageCount()).toBe(1);
});
