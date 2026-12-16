import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';

// Páginas-tipo, com as calculadoras já preenchidas pela URL para o resultado entrar na conferência.
const PAGINAS = [
  { nome: 'home', caminho: '/' },
  ...["clt-vs-pj","horas-extras","seguro-desemprego","fgts","bolsa-estagio"].map(nome => ({nome, caminho:'/trabalho/'+nome+'/'})),
  { nome: 'assunto', caminho: '/trabalho/' },
  { nome: 'Documentos', caminho: '/documentos/' },
  ...["cpf","cnpj","pis-pasep","cnh","inscricao-estadual","chave-nfe","ofx-para-excel"].map(nome => ({nome,caminho:'/documentos/'+nome+'/'})),
  { nome: 'Finanças', caminho: '/financas/' },
  ...['alcool-ou-gasolina', 'porcentagem', 'juros-compostos', 'financiamento', 'consumo-de-energia', 'dias-uteis', 'reajuste-de-aluguel', 'churrasco'].map(nome => ({nome, caminho: `/financas/${nome}/`})),
  { nome: 'MEI', caminho: '/mei/' },
  ...['precificacao', 'limite-mei', 'custo-de-funcionario', 'qr-code-pix', 'recibo', 'link-whatsapp', 'retencao-de-impostos'].map(nome => ({nome, caminho: `/mei/${nome}/`})),
  { nome: 'salário líquido', caminho: '/trabalho/salario-liquido/?bruto=6000&dependentes=1&pensao=300&outros=150' },
  { nome: '13º', caminho: '/trabalho/decimo-terceiro/?salario=3000&meses=6&adicionais=200' },
  { nome: 'férias', caminho: '/trabalho/ferias/?salario=3000&dias=20&vender=10&adiantar13=1&inicio=2026-03-01' },
  {
    nome: 'rescisão',
    caminho: '/trabalho/rescisao/?salario=3000&admissao=2024-03-01&desligamento=2026-03-15&aviso=indenizado&vencidas=1',
  },
  { nome: 'faixa salarial', caminho: '/trabalho/salario-liquido/5000/' },
  { nome: 'sobre', caminho: '/sobre/' },
  { nome: 'metodologia', caminho: '/metodologia/' },
  { nome: 'privacidade', caminho: '/privacidade/' },
  { nome: '404', caminho: '/pagina-que-nao-existe/', status: 404 },
];

for (const tema of ['light', 'dark'] as const) {
  test.describe(`tema ${tema === 'light' ? 'claro' : 'escuro'}`, () => {
    test.use({ colorScheme: tema });

    for (const pagina of PAGINAS) {
      test(pagina.nome, async ({ page }) => {
        const erros: string[] = [];
        page.on('pageerror', (e) => erros.push(e.message));
        page.on('console', (m) => {
          // A 404 registra o próprio "404 (Not Found)" do documento; isso é esperado.
          if (m.type() === 'error' && !(pagina.status === 404 && /404/.test(m.text()))) erros.push(m.text());
        });

        const resposta = await page.goto(pagina.caminho);
        expect(resposta?.status()).toBe(pagina.status ?? 200);
        await page.waitForLoadState('networkidle');

        await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);

        const sobra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(sobra, 'rolagem horizontal').toBeLessThanOrEqual(0);

        const texto = await page.locator('body').innerText();
        for (const lixo of ['NaN', 'undefined', 'Invalid Date']) expect(texto, `texto "${lixo}"`).not.toContain(lixo);

        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze();
        const graves = violations
          .filter((v) => v.impact === 'serious' || v.impact === 'critical')
          .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 5).join(' | ')}`);
        expect(graves, 'violações de acessibilidade').toEqual([]);

        expect(erros, 'erros no console').toEqual([]);
      });
    }
  });
}
