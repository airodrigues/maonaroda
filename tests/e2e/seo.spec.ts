import { test, expect } from '@playwright/test';

test('sitemap só com páginas indexáveis', async ({ request }) => {
  const indice = await request.get('/sitemap-index.xml');
  expect(indice.status()).toBe(200);
  const sitemap = await (await request.get('/sitemap-0.xml')).text();
  expect(sitemap).toContain('https://maonarodaweb.com.br/trabalho/rescisao/');
  expect(sitemap).toContain('https://maonarodaweb.com.br/trabalho/salario-liquido/5000/');
  expect(sitemap).toContain('https://maonarodaweb.com.br/trabalho/');
  for (const slug of ["clt-vs-pj","horas-extras","seguro-desemprego","fgts","bolsa-estagio"]) expect(sitemap).toContain('/trabalho/'+slug+'/');
  expect(sitemap).toContain('/mei/');
  expect(sitemap).toContain('/mei/recibo/');
  expect(sitemap).toContain('/financas/financiamento/');
  for (const slug of ["cpf","cnpj","pis-pasep","cnh","inscricao-estadual","chave-nfe","ofx-para-excel"]) expect(sitemap).toContain('/documentos/'+slug+'/');
  expect(sitemap).not.toContain('/dev/');
  expect(sitemap).not.toContain('/404');
});

test('robots.txt aponta o sitemap', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Sitemap: https://maonarodaweb.com.br/sitemap-index.xml');
});

test('ferramenta tem Open Graph com imagem própria', async ({ page, request }) => {
  await page.goto('/trabalho/rescisao/');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /.+/);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
  const imagem = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(imagem).toMatch(/^https:\/\/maonarodaweb.com.br\/og\/.+\.png$/);
  const resposta = await request.get(new URL(imagem!).pathname);
  expect(resposta.status()).toBe(200);
  expect(resposta.headers()['content-type']).toMatch(/^image\/png/);
});

test('páginas institucionais têm um H1', async ({ page }) => {
  for (const caminho of ['/sobre/', '/metodologia/', '/privacidade/']) {
    await page.goto(caminho);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  }
});

test('metodologia lista as fontes com a data de conferência', async ({ page }) => {
  await page.goto('/metodologia/');
  await expect(page.getByRole('link', { name: /Tabela de contribuição mensal/ })).toHaveAttribute('href', /^https:\/\/www\.gov\.br\//);
  await expect(page.locator('main')).toContainText('10/11/2026');
});

test('nenhuma requisição a terceiros', async ({ page, baseURL }) => {
  const externas: string[] = [];
  page.on('request', (r) => {
    const url = new URL(r.url());
    if (url.origin !== new URL(baseURL!).origin && url.protocol !== 'data:') externas.push(r.url());
  });
  await page.goto('/');
  await page.getByRole('combobox').fill('ferias');
  await page.goto('/trabalho/salario-liquido/?bruto=5000');
  await expect(page.getByRole('region', { name: /resultado/i })).toBeVisible();
  expect(externas).toEqual([]);
});

test('a CSP não bloqueia nada nas páginas', async ({ page }) => {
  const bloqueios: string[] = [];
  page.on('console', (m) => {
    if (/Content Security Policy|Refused to/i.test(m.text())) bloqueios.push(m.text());
  });
  await page.goto('/');
  await expect(page.locator('meta[http-equiv="content-security-policy"]')).toHaveCount(1);
  await page.getByRole('combobox').fill('ferias');
  await expect(page.getByRole('option').first()).toBeVisible();
  await page.goto('/trabalho/salario-liquido/5000/');
  await expect(page.getByRole('region', { name: /resultado/i })).toBeVisible();
  await page.getByRole('button', { name: /tema/i }).click();
  expect(bloqueios).toEqual([]);
});
