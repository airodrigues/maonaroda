# Mão na Roda — Ciclo 1 (Fundação + CLT essencial) — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publicar o `maonaroda.com.br` como site estático com home, páginas de assunto, quatro calculadoras CLT (salário líquido, 13º, férias, rescisão), cerca de 40 páginas por faixa salarial e páginas institucionais.

**Architecture:** Site Astro 100% estático. Três camadas independentes: dados legais por ano (`src/data/legal/`), motores de cálculo em TypeScript puro com aritmética em centavos (`src/lib/calc/`) e interface (componentes Svelte montados em layouts Astro). Home, assuntos, busca e sitemap são gerados a partir de uma coleção de conteúdo com um arquivo por ferramenta.

**Tech Stack:** Astro, Svelte 5, Tailwind CSS 4, TypeScript estrito, Vitest, Playwright, @axe-core/playwright, Satori + @resvg/resvg-js, Lucide, Fontsource. Deploy no Cloudflare Pages.

**Spec:** `docs/superpowers/specs/2026-11-10-maonaroda-fundacao-clt-design.md` — leia antes de começar qualquer tarefa.

## Global Constraints

- Node 22 ou superior; npm. Versões estáveis mais recentes de Astro (5 ou superior), Svelte (5 ou superior) e Tailwind (4 ou superior).
- `output: 'static'`, `trailingSlash: 'always'`, `site: 'https://maonaroda.com.br'`. Sem adaptador de servidor, sem API própria, sem backend.
- Todo valor monetário é `Centavos` (inteiro). Nenhum cálculo monetário em reais com ponto flutuante.
- Nenhum valor legal oficial (INSS, IRRF, salário mínimo) é escrito de memória: só entra em `src/data/legal/2026.ts` com URL da fonte oficial e data de conferência (Tarefa 9).
- Nenhum dado digitado pelo usuário é enviado pela rede.
- Identificadores, nomes de arquivos e textos em português; todo texto visível em pt-BR, tom direto e coloquial.
- Cores, fontes, raios e sombras só via tokens (seção 5.1 da spec): amarelo `#FFD60A`, preto `#141414`, creme `#FFFBEA`; assuntos: trabalho `#FFD60A`, MEI `#B8F2C9`, finanças `#BFDDFF`, documentos `#FFC9DE`. Amarelo nunca como cor de texto sobre fundo claro.
- Fontes hospedadas no próprio site: Bricolage Grotesque (títulos, 800) e Plus Jakarta Sans (texto; algarismos tabulares em valores).
- Sem emojis na interface; ícones Lucide em SVG embutido.
- Responsivo, celular primeiro. Toda página é conferida em 375, 768 e 1280 px, sem rolagem horizontal; áreas de toque de 44 px ou mais; `inputmode="decimal"`/`"numeric"` nos campos numéricos.
- Modo escuro por `prefers-color-scheme` com alternador lembrado em `localStorage`; animações desligadas com `prefers-reduced-motion`.
- WCAG 2.1 AA; Lighthouse (celular) 95 ou mais nas quatro categorias.
- Nunca há anúncio entre formulário e resultado; `anuncios: false` no ciclo 1.
- Commits pequenos, um por tarefa no mínimo, terminando com `Co-Authored-By: Claude <noreply@anthropic.com>`.

## Review Focus

1. **Texto de moeda em formatos variados** ("5.000,50", "5000.5", "R$ 5.000", "5,5", colado com espaços): deve virar o valor que a pessoa quis dizer; lixo vira campo vazio, nunca `NaN` na tela. → testes na Tarefa 2.
2. **Descontos maiores que o bruto** (pensão + outros descontos acima do salário; rescisão por pedido de demissão com aviso não cumprido): o líquido nunca aparece negativo; mostra R$ 0,00 e uma linha explicando. → testes nas Tarefas 5 e 8.
3. **Link compartilhado adulterado** (`?bruto=1e30`, `?bruto=abc`, `?dependentes=-3`, parâmetros desconhecidos): a página abre, usa só os campos válidos e não quebra. → testes na Tarefa 11.
4. **Datas de borda na rescisão** (admissão e desligamento no mesmo mês, menos de 15 dias trabalhados, 29 de fevereiro, desligamento em 31): contagem de avos e de dias correta, sem `Invalid Date`. → testes na Tarefa 8.
5. **Salário fora da faixa comum** (zero, abaixo do salário mínimo, acima de R$ 10 milhões): zero e vazio não mostram resultado nem erro; acima do máximo mostra mensagem ao lado do campo. → testes nas Tarefas 2 e 12.

---

## Estrutura de arquivos

```
astro.config.mjs  svelte.config.js  tsconfig.json  vitest.config.ts  playwright.config.ts
public/_headers  public/favicon.svg
src/
  config.ts                         # nome do site, URL, anuncios:false
  styles/global.css                 # tokens Tailwind (@theme) e modo escuro
  data/
    assuntos.ts                     # 4 assuntos
    faixas-salariais.ts             # lista de valores das páginas por faixa
    legal/tipos.ts  legal/2026.ts  legal/index.ts
  lib/
    calc/dinheiro.ts  datas.ts  inss.ts  irrf.ts
    calc/salario-liquido.ts  decimo-terceiro.ts  ferias.ts  rescisao.ts
    calc/__fixtures__/tabela-teste.ts
    estado-url.ts                   # ler/escrever entradas na URL
    busca.ts                        # normalização e filtro da busca
    seo.ts                          # geradores de JSON-LD
  content.config.ts                 # esquema da coleção "ferramentas"
  content/ferramentas/*.md          # um por ferramenta (publicadas e "em breve")
  components/ui/*.svelte            # CampoMoeda, CampoNumero, CampoData, Seletor, CartaoResultado, LinhaDetalhe, BotaoCopiar, BotaoCompartilhar, NumeroAnimado
  components/ferramentas/*.svelte   # SalarioLiquido, DecimoTerceiro, Ferias, Rescisao
  components/site/*.astro           # Cabecalho, Rodape, CartaoFerramenta, Faq, Trilha, EspacoAnuncio, Icone, AlternadorTema, Busca.svelte
  layouts/Base.astro  Ferramenta.astro
  pages/index.astro  404.astro  sobre.astro  metodologia.astro  privacidade.astro
  pages/[assunto]/index.astro
  pages/trabalho/salario-liquido/index.astro  [faixa].astro
  pages/trabalho/decimo-terceiro.astro  ferias.astro  rescisao.astro
  pages/og/[...slug].png.ts  pages/busca.json.ts  pages/robots.txt.ts
tests/e2e/*.spec.ts
docs/publicacao.md
```

Testes de unidade ficam ao lado do arquivo testado (`inss.test.ts`).

---

### Task 1: Esqueleto do projeto, tokens e ferramentas de teste

**Files:**
- Create: `package.json`, `astro.config.mjs`, `svelte.config.js`, `tsconfig.json`, `vitest.config.ts`, `playwright.config.ts`, `src/config.ts`, `src/styles/global.css`, `src/pages/index.astro` (provisória), `tests/e2e/fumaca.spec.ts`

**Interfaces:**
- Produces: scripts npm `dev`, `build`, `preview`, `test` (Vitest, `src/**/*.test.ts`), `test:e2e` (Playwright contra `npm run preview`, projetos `celular` 375×812, `tablet` 768×1024, `desktop` 1280×800), `check` (`astro check`).
- Produces: `src/config.ts` exportando `SITE = { nome: 'Mão na Roda', url: 'https://maonaroda.com.br', anuncios: false, anoVigente: 2026 }`.
- Produces: tokens Tailwind em `global.css` via `@theme`: cores `marca` (#FFD60A), `tinta` (#141414), `creme` (#FFFBEA), `papel` (#FFFFFF), `assunto-trabalho`, `assunto-mei`, `assunto-financas`, `assunto-documentos`; fontes `font-titulo`, `font-texto`; raios `rounded-cartao` (18px), `rounded-campo` (12px); sombra `shadow-dura` (`4px 4px 0 var(--color-tinta)`). Modo escuro por atributo `data-tema="escuro"` em `<html>` (variante `dark` do Tailwind ligada a esse atributo), com variáveis de superfície `--fundo`, `--cartao`, `--texto`, `--contorno` trocadas no escuro.

- [ ] **Step 1:** Criar o projeto Astro vazio (template mínimo, TypeScript estrito) na raiz existente sem apagar `docs/` nem `.gitignore`; adicionar integrações `@astrojs/svelte`, `@astrojs/sitemap`, Tailwind 4 via `@tailwindcss/vite`; instalar `vitest`, `@playwright/test`, `@axe-core/playwright`, `@fontsource-variable/bricolage-grotesque`, `@fontsource-variable/plus-jakarta-sans`, `lucide-static`.
- [ ] **Step 2:** Configurar `astro.config.mjs` com `site`, `output: 'static'`, `trailingSlash: 'always'`, `build.format: 'directory'`.
- [ ] **Step 3:** Escrever `global.css` com os tokens acima, importação das duas fontes e `font-variant-numeric: tabular-nums` na classe utilitária `valor`.
- [ ] **Step 4:** Escrever o teste de fumaça que falha:

```ts
// tests/e2e/fumaca.spec.ts
import { test, expect } from '@playwright/test';
test('home carrega com a marca e sem rolagem horizontal', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const sobra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(sobra).toBeLessThanOrEqual(0);
});
```

- [ ] **Step 5:** Run `npm run build && npm run test:e2e` — Expected: FAIL (sem H1 / `lang`).
- [ ] **Step 6:** Criar `src/pages/index.astro` provisória com `<html lang="pt-BR">`, um H1 em `font-titulo` sobre fundo `marca` e um cartão com `shadow-dura`.
- [ ] **Step 7:** Run `npm run check && npm run build && npm run test:e2e` — Expected: PASS nos três projetos.
- [ ] **Step 8:** Commit `chore: scaffold Astro project with design tokens and test tooling`.

---

### Task 2: Aritmética de dinheiro

**Files:**
- Create: `src/lib/calc/dinheiro.ts`, `src/lib/calc/dinheiro.test.ts`

**Interfaces:**
- Produces:
  - `type Centavos = number`
  - `VALOR_MAXIMO: Centavos = 1_000_000_000` (R$ 10 milhões)
  - `arredondar(valor: number): Centavos` — metade para cima
  - `porcentagem(base: Centavos, aliquota: number): Centavos` — `arredondar(base * aliquota)`
  - `proporcional(valor: Centavos, numerador: number, denominador: number): Centavos`
  - `parseMoeda(texto: string): Centavos | null`
  - `formatarMoeda(valor: Centavos): string` — `"R$ 5.000,50"` (espaço não separável do `Intl` normalizado para espaço comum)
  - `formatarPercentual(fracao: number, casas = 1): string` — `"10,4%"`

- [ ] **Step 1:** Escrever os testes que falham:

```ts
import { describe, it, expect } from 'vitest';
import { arredondar, porcentagem, proporcional, parseMoeda, formatarMoeda, formatarPercentual, VALOR_MAXIMO } from './dinheiro';

describe('dinheiro', () => {
  it('arredonda metade para cima', () => {
    expect(arredondar(11292.12)).toBe(11292);
    expect(arredondar(0.5)).toBe(1);
    expect(arredondar(99.4999)).toBe(99);
  });
  it('porcentagem e proporcional', () => {
    expect(porcentagem(125468, 0.09)).toBe(11292);
    expect(proporcional(100000, 1, 3)).toBe(33333);
    expect(proporcional(50000, 1, 3)).toBe(16667);
  });
  it.each([
    ['5000', 500000], ['5.000', 500000], ['5.000,50', 500050], ['5000,5', 500050],
    ['5000.5', 500050], ['5000.50', 500050], ['R$ 5.000,00', 500000], [' 1.234.567,89 ', 123456789],
    ['5,5', 550], ['0', 0],
  ])('parseMoeda(%s) = %i', (texto, esperado) => expect(parseMoeda(texto)).toBe(esperado));
  it.each(['', '   ', 'abc', '-50', '1e30', '5,00,0', 'R$'])('parseMoeda(%s) = null', (t) =>
    expect(parseMoeda(t)).toBeNull());
  it('rejeita acima do máximo', () => {
    expect(parseMoeda('10.000.000,00')).toBe(VALOR_MAXIMO);
    expect(parseMoeda('10.000.000,01')).toBeNull();
  });
  it('formata', () => {
    expect(formatarMoeda(500050)).toBe('R$ 5.000,50');
    expect(formatarMoeda(0)).toBe('R$ 0,00');
    expect(formatarPercentual(0.10376)).toBe('10,4%');
  });
});
```

- [ ] **Step 2:** Run `npx vitest run src/lib/calc/dinheiro.test.ts` — Expected: FAIL (módulo inexistente).
- [ ] **Step 3:** Implementar `dinheiro.ts`. Regra do `parseMoeda`: remover `R$` e espaços; com vírgula, pontos são milhar e a vírgula é decimal; só com ponto, um único ponto seguido de 1 ou 2 dígitos é decimal, caso contrário é milhar; no máximo 2 casas decimais; qualquer outro caractere devolve `null`.
- [ ] **Step 4:** Run o mesmo comando — Expected: PASS.
- [ ] **Step 5:** Commit `feat: add money arithmetic in integer cents`.

---

### Task 3: Tipos legais, tabela de teste e INSS

**Files:**
- Create: `src/data/legal/tipos.ts`, `src/lib/calc/__fixtures__/tabela-teste.ts`, `src/lib/calc/inss.ts`, `src/lib/calc/inss.test.ts`

**Interfaces:**
- Produces (`tipos.ts`):

```ts
import type { Centavos } from '../../lib/calc/dinheiro';
export interface Fonte { nome: string; url: string; conferidoEm: string } // AAAA-MM-DD
export interface FaixaInss { ate: Centavos; aliquota: number }
export interface FaixaIrrf { ate: Centavos | null; aliquota: number; deducao: Centavos }
export interface ReducaoIrrf { limiteIsencao: Centavos; limiteReducao: Centavos; reducaoMaxima: Centavos; constante: Centavos; fator: number }
export type Verba = 'saldoSalario' | 'avisoIndenizado' | 'decimoTerceiro' | 'feriasIndenizadas' | 'feriasGozadas' | 'abonoPecuniario';
export interface TabelaLegal {
  ano: number;
  salarioMinimo: Centavos;
  inss: { faixas: FaixaInss[]; fonte: Fonte };          // a última faixa termina no teto
  irrf: { faixas: FaixaIrrf[]; deducaoDependente: Centavos; descontoSimplificado: Centavos; reducao: ReducaoIrrf | null; fonte: Fonte };
  regrasVerba: Record<'decimoTerceiro' | 'ferias', { permiteSimplificado: boolean; aplicaReducao: boolean }>;
  incidencias: Record<Verba, { inss: boolean; irrf: boolean }>;
  fgts: { aliquota: number; multaSemJustaCausa: number; multaAcordo: number; saqueAcordo: number };
  fontes: Fonte[];
}
```

- Produces (`tabela-teste.ts`): `TABELA_TESTE: TabelaLegal`, **tabela fixa só para testar os algoritmos, não é a tabela vigente**:
  - `ano: 2099`, `salarioMinimo: 141200`
  - INSS: `{ate:141200, aliquota:0.075}`, `{ate:266668, aliquota:0.09}`, `{ate:400003, aliquota:0.12}`, `{ate:778602, aliquota:0.14}`
  - IRRF: `{ate:242880, 0, 0}`, `{ate:282665, 0.075, 18216}`, `{ate:375105, 0.15, 39416}`, `{ate:466468, 0.225, 67549}`, `{ate:null, 0.275, 90873}`; `deducaoDependente: 18959`; `descontoSimplificado: 60720`; `reducao: {limiteIsencao:500000, limiteReducao:735000, reducaoMaxima:31289, constante:97862, fator:0.133145}`
  - `regrasVerba`: `decimoTerceiro` e `ferias` ambos `{permiteSimplificado:false, aplicaReducao:false}`
  - `incidencias`: `saldoSalario {true,true}`, `decimoTerceiro {true,true}`, `feriasGozadas {true,true}`, `avisoIndenizado {false,false}`, `feriasIndenizadas {false,false}`, `abonoPecuniario {false,false}`
  - `fgts: {aliquota:0.08, multaSemJustaCausa:0.4, multaAcordo:0.2, saqueAcordo:0.8}`
- Produces (`inss.ts`):

```ts
export interface LinhaInss { de: Centavos; ate: Centavos; aliquota: number; base: Centavos; valor: Centavos }
export interface ResultadoInss { total: Centavos; faixas: LinhaInss[]; aliquotaEfetiva: number }
export function calcularInss(base: Centavos, tabela: TabelaLegal): ResultadoInss
```

- [ ] **Step 1:** Criar `tipos.ts` e `tabela-teste.ts` conforme acima.
- [ ] **Step 2:** Escrever os testes que falham:

```ts
import { TABELA_TESTE as T } from './__fixtures__/tabela-teste';
import { calcularInss } from './inss';
it.each([
  [0, 0], [141200, 10590], [141201, 10590], [300000, 25882], [500000, 51882],
  [778602, 90886], [778603, 90886], [2000000, 90886],
])('INSS de %i = %i', (base, total) => expect(calcularInss(base, T).total).toBe(total));
it('detalha por faixa e soma o total', () => {
  const r = calcularInss(300000, T);
  expect(r.faixas.map((f) => f.valor)).toEqual([10590, 11292, 4000]);
  expect(r.faixas.reduce((s, f) => s + f.valor, 0)).toBe(r.total);
  expect(r.aliquotaEfetiva).toBeCloseTo(0.08627, 4);
});
it('base zero tem alíquota efetiva zero', () => expect(calcularInss(0, T).aliquotaEfetiva).toBe(0));
```

- [ ] **Step 3:** Run `npx vitest run src/lib/calc/inss.test.ts` — Expected: FAIL.
- [ ] **Step 4:** Implementar `calcularInss`: para cada faixa, base da faixa = parte do salário dentro dela (limitada ao teto), valor = `porcentagem(baseFaixa, aliquota)` arredondado por faixa; total = soma das faixas; `faixas` só contém faixas com base maior que zero.
- [ ] **Step 5:** Run — Expected: PASS.
- [ ] **Step 6:** Commit `feat: add legal table types and progressive INSS engine`.

---

### Task 4: IRRF

**Files:**
- Create: `src/lib/calc/irrf.ts`, `src/lib/calc/irrf.test.ts`

**Interfaces:**
- Consumes: `TabelaLegal`, `porcentagem`, `arredondar`.
- Produces:

```ts
export interface EntradaIrrf {
  rendimento: Centavos;          // rendimento tributável bruto (base da redução)
  inss: Centavos; dependentes: number; pensao: Centavos;
  permiteSimplificado?: boolean; // padrão true
  aplicaReducao?: boolean;       // padrão true
}
export interface ResultadoIrrf {
  metodo: 'simplificado' | 'legal'; deducoes: Centavos; base: Centavos;
  impostoSemReducao: Centavos; reducao: Centavos; total: Centavos; aliquotaEfetiva: number; // total / rendimento
}
export function calcularIrrf(entrada: EntradaIrrf, tabela: TabelaLegal): ResultadoIrrf
```

- [ ] **Step 1:** Escrever os testes que falham (INSS vindo de `calcularInss` com `TABELA_TESTE`):

```ts
const irrf = (rendimento: number, extra: Partial<EntradaIrrf> = {}) =>
  calcularIrrf({ rendimento, inss: calcularInss(rendimento, T).total, dependentes: 0, pensao: 0, ...extra }, T);

it('3000: simplificado, isento', () => {
  const r = irrf(300000);
  expect(r).toMatchObject({ metodo: 'simplificado', deducoes: 60720, base: 239280, total: 0 });
});
it('5000: imposto 312,89 zerado pela redução', () => {
  expect(irrf(500000)).toMatchObject({ metodo: 'simplificado', base: 439280, impostoSemReducao: 31289, reducao: 31289, total: 0 });
});
it('6000: deduções legais e redução parcial', () => {
  expect(irrf(600000)).toMatchObject({ metodo: 'legal', deducoes: 65882, base: 534118, impostoSemReducao: 56009, reducao: 17975, total: 38034 });
});
it('7350 e acima: sem redução', () => {
  expect(irrf(735000).reducao).toBe(0);
  expect(irrf(1000000)).toMatchObject({ base: 909114, impostoSemReducao: 159133, reducao: 0, total: 159133 });
});
it('5000 com 2 dependentes: legal, redução limitada ao imposto', () => {
  expect(irrf(500000, { dependentes: 2 })).toMatchObject({ metodo: 'legal', deducoes: 89800, base: 410200, impostoSemReducao: 24746, reducao: 24746, total: 0 });
});
it('opções desligam simplificado e redução', () => {
  const r = irrf(300000, { permiteSimplificado: false, aplicaReducao: false });
  expect(r).toMatchObject({ metodo: 'legal', base: 274118, total: 2343 });
});
it('tabela sem redução (reducao: null) não reduz', () => {
  expect(calcularIrrf({ rendimento: 500000, inss: 51882, dependentes: 0, pensao: 0 }, { ...T, irrf: { ...T.irrf, reducao: null } }).total).toBe(31289);
});
it('deduções maiores que o rendimento não geram base negativa', () => {
  expect(irrf(200000, { pensao: 500000 })).toMatchObject({ base: 0, total: 0 });
});
```

- [ ] **Step 2:** Run `npx vitest run src/lib/calc/irrf.test.ts` — Expected: FAIL.
- [ ] **Step 3:** Implementar. Deduções legais = INSS + dependentes × `deducaoDependente` + pensão. Escolhe o método que dá a maior dedução (empate: `legal`). Imposto = `arredondar(base × aliquota) − deducao` da faixa da base, mínimo 0. Redução: rendimento ≤ `limiteIsencao` → `reducaoMaxima`; entre os limites → `arredondar(constante − fator × rendimento)`, mínimo 0; a partir de `limiteReducao` → 0; sempre limitada ao imposto.
- [ ] **Step 4:** Run — Expected: PASS.
- [ ] **Step 5:** Commit `feat: add IRRF engine with simplified discount and 2026 reduction`.

---

### Task 5: Motor do salário líquido

**Files:**
- Create: `src/lib/calc/salario-liquido.ts`, `src/lib/calc/salario-liquido.test.ts`, `src/lib/calc/validacao.ts`

**Interfaces:**
- Produces (`validacao.ts`): `interface ErroCampo { campo: string; mensagem: string }`
- Produces:

```ts
export interface EntradaSalario { bruto: Centavos; dependentes: number; pensao: Centavos; outrosDescontos: Centavos }
export interface ResultadoSalario {
  bruto: Centavos; inss: ResultadoInss; irrf: ResultadoIrrf; pensao: Centavos; outrosDescontos: Centavos;
  totalDescontos: Centavos; liquido: Centavos; descontosExcedemBruto: boolean;
}
export function validarSalario(e: EntradaSalario): ErroCampo[]
export function calcularSalarioLiquido(e: EntradaSalario, tabela: TabelaLegal): ResultadoSalario
```

- [ ] **Step 1:** Testes que falham:

```ts
const calc = (bruto: number, extra = {}) => calcularSalarioLiquido({ bruto, dependentes: 0, pensao: 0, outrosDescontos: 0, ...extra }, T);
it.each([[300000, 274118], [500000, 448118], [600000, 496084], [1000000, 749981]])('líquido de %i = %i', (b, l) =>
  expect(calc(b).liquido).toBe(l));
it('outros descontos e pensão saem do líquido', () => {
  const r = calc(500000, { outrosDescontos: 30000 });
  expect(r.liquido).toBe(418118);
  expect(r.totalDescontos).toBe(81882);
});
it('descontos acima do bruto: líquido zero e aviso', () => {
  const r = calc(200000, { outrosDescontos: 900000 });
  expect(r.liquido).toBe(0);
  expect(r.descontosExcedemBruto).toBe(true);
});
it('valida', () => {
  expect(validarSalario({ bruto: 500000, dependentes: 0, pensao: 0, outrosDescontos: 0 })).toEqual([]);
  expect(validarSalario({ bruto: 500000, dependentes: -1, pensao: 0, outrosDescontos: 0 })[0].campo).toBe('dependentes');
  expect(validarSalario({ bruto: 500000, dependentes: 21, pensao: 0, outrosDescontos: 0 })[0].campo).toBe('dependentes');
});
```

- [ ] **Step 2:** Run `npx vitest run src/lib/calc/salario-liquido.test.ts` — Expected: FAIL.
- [ ] **Step 3:** Implementar. Dependentes válidos: inteiro de 0 a 20. `liquido = max(0, bruto − inss − irrf − pensao − outrosDescontos)`.
- [ ] **Step 4:** Run — Expected: PASS.
- [ ] **Step 5:** Commit `feat: add net salary engine`.

---

### Task 6: Motor do décimo terceiro

**Files:**
- Create: `src/lib/calc/decimo-terceiro.ts`, `src/lib/calc/decimo-terceiro.test.ts`

**Interfaces:**
- Produces:

```ts
export interface EntradaDecimo { salario: Centavos; meses: number; dependentes: number; mediaAdicionais: Centavos }
export interface ResultadoDecimo { bruto: Centavos; primeiraParcela: Centavos; inss: ResultadoInss; irrf: ResultadoIrrf; segundaParcela: Centavos; liquidoTotal: Centavos }
export function validarDecimo(e: EntradaDecimo): ErroCampo[]            // meses inteiro de 1 a 12
export function calcularDecimoTerceiro(e: EntradaDecimo, tabela: TabelaLegal): ResultadoDecimo
```

- [ ] **Step 1:** Testes que falham:

```ts
const calc = (salario: number, meses: number, extra = {}) =>
  calcularDecimoTerceiro({ salario, meses, dependentes: 0, mediaAdicionais: 0, ...extra }, T);
it('6 meses de 3000', () => {
  const r = calc(300000, 6);
  expect(r).toMatchObject({ bruto: 150000, primeiraParcela: 75000, segundaParcela: 63618, liquidoTotal: 138618 });
  expect(r.inss.total).toBe(11382);
  expect(r.irrf.total).toBe(0);
});
it('12 meses de 12000', () => {
  const r = calc(1200000, 12);
  expect(r.inss.total).toBe(90886);
  expect(r.irrf.total).toBe(214133);
  expect(r.segundaParcela).toBe(294981);
});
it('média de adicionais entra na base', () => expect(calc(300000, 12, { mediaAdicionais: 60000 }).bruto).toBe(360000));
it('usa regrasVerba.decimoTerceiro da tabela', () => {
  // TABELA_TESTE: sem simplificado e sem redução → 3000 × 12 meses paga 23,43 de IRRF
  expect(calc(300000, 12).irrf.total).toBe(2343);
});
```

- [ ] **Step 2:** Run — Expected: FAIL.
- [ ] **Step 3:** Implementar. `bruto = proporcional(salario + mediaAdicionais, meses, 12)`; `primeiraParcela = arredondar(bruto / 2)`; INSS e IRRF sobre o bruto total, IRRF com as opções de `tabela.regrasVerba.decimoTerceiro`; `segundaParcela = bruto − primeiraParcela − inss − irrf`.
- [ ] **Step 4:** Run — Expected: PASS.
- [ ] **Step 5:** Commit `feat: add 13th salary engine`.

---

### Task 7: Motor de férias

**Files:**
- Create: `src/lib/calc/datas.ts`, `src/lib/calc/datas.test.ts`, `src/lib/calc/ferias.ts`, `src/lib/calc/ferias.test.ts`

**Interfaces:**
- Produces (`datas.ts`, datas sempre em texto ISO `AAAA-MM-DD`, calculadas em UTC):
  - `dataValida(iso: string): boolean`
  - `somarDias(iso: string, dias: number): string`
  - `diasEntre(inicio: string, fim: string): number` — exclusivo do início
  - `formatarData(iso: string): string` — `"15/03/2026"`
- Produces (`ferias.ts`):

```ts
export interface EntradaFerias { salario: Centavos; dias: number; diasVendidos: number; adiantar13: boolean; dependentes: number; mediaAdicionais: Centavos; inicio: string | null }
export interface ResultadoFerias { ferias: Centavos; terco: Centavos; abono: Centavos; tercoAbono: Centavos; adiantamento13: Centavos; inss: ResultadoInss; irrf: ResultadoIrrf; liquido: Centavos; pagarAte: string | null }
export function validarFerias(e: EntradaFerias): ErroCampo[]
export function calcularFerias(e: EntradaFerias, tabela: TabelaLegal): ResultadoFerias
```

- [ ] **Step 1:** Testes que falham:

```ts
// datas.test.ts
it('datas', () => {
  expect(dataValida('2024-02-29')).toBe(true);
  expect(dataValida('2026-02-29')).toBe(false);
  expect(dataValida('abc')).toBe(false);
  expect(somarDias('2026-03-15', 36)).toBe('2026-04-20');
  expect(somarDias('2026-03-01', -2)).toBe('2026-02-27');
  expect(diasEntre('2026-03-01', '2026-03-15')).toBe(14);
  expect(formatarData('2026-03-15')).toBe('15/03/2026');
});
// ferias.test.ts
const base = { diasVendidos: 0, adiantar13: false, dependentes: 0, mediaAdicionais: 0, inicio: null };
it('30 dias de 1500', () => {
  const r = calcularFerias({ ...base, salario: 150000, dias: 30 }, T);
  expect(r).toMatchObject({ ferias: 150000, terco: 50000, abono: 0, liquido: 184118 });
  expect(r.inss.total).toBe(15882);
});
it('30 dias de 9000', () => {
  const r = calcularFerias({ ...base, salario: 900000, dias: 30 }, T);
  expect(r.inss.total).toBe(90886);
  expect(r.irrf.total).toBe(214133);
  expect(r.liquido).toBe(894981);
});
it('20 dias + venda de 10: abono sem INSS nem IRRF', () => {
  const r = calcularFerias({ ...base, salario: 150000, dias: 20, diasVendidos: 10 }, T);
  expect(r).toMatchObject({ ferias: 100000, terco: 33333, abono: 50000, tercoAbono: 16667, liquido: 190000 });
  expect(r.inss.total).toBe(10000);
});
it('adiantamento do 13º é metade do salário, sem descontos', () =>
  expect(calcularFerias({ ...base, salario: 150000, dias: 30, adiantar13: true }, T).adiantamento13).toBe(75000));
it('prazo de pagamento: 2 dias antes do início', () =>
  expect(calcularFerias({ ...base, salario: 150000, dias: 30, inicio: '2026-03-01' }, T).pagarAte).toBe('2026-02-27'));
it('valida', () => {
  const erro = (e: object) => validarFerias({ ...base, salario: 150000, dias: 30, ...e }).map((x) => x.campo);
  expect(erro({})).toEqual([]);
  expect(erro({ dias: 31 })).toContain('dias');
  expect(erro({ dias: 4 })).toContain('dias');               // mínimo 5
  expect(erro({ dias: 20, diasVendidos: 11 })).toContain('diasVendidos'); // máximo 10
  expect(erro({ dias: 25, diasVendidos: 10 })).toContain('diasVendidos'); // dias + vendidos ≤ 30
  expect(erro({ inicio: '2026-02-30' })).toContain('inicio');
});
```

- [ ] **Step 2:** Run `npx vitest run src/lib/calc/datas.test.ts src/lib/calc/ferias.test.ts` — Expected: FAIL.
- [ ] **Step 3:** Implementar. `ferias = proporcional(salario + mediaAdicionais, dias, 30)`; `terco = proporcional(ferias, 1, 3)`; abono idem sobre `diasVendidos`; INSS e IRRF sobre `ferias + terco` (IRRF com `tabela.regrasVerba.ferias`); `liquido = ferias + terco + abono + tercoAbono + adiantamento13 − inss − irrf`.
- [ ] **Step 4:** Run — Expected: PASS.
- [ ] **Step 5:** Commit `feat: add vacation pay engine and date helpers`.

---

### Task 8: Motor de rescisão

**Files:**
- Modify: `src/lib/calc/datas.ts`, `src/lib/calc/datas.test.ts`
- Create: `src/lib/calc/rescisao.ts`, `src/lib/calc/rescisao.test.ts`

**Interfaces:**
- Produces (acréscimos em `datas.ts`):
  - `anosCompletos(inicio: string, fim: string): number`
  - `mesesCompletos(inicio: string, fim: string): number`
  - `avosDecimo(admissao: string, fim: string): number` — meses do ano civil de `fim` com 15 dias ou mais trabalhados, de 0 a 12
  - `avosFerias(admissao: string, fim: string): number` — meses desde o último aniversário da admissão até `fim`, fração de 15 dias ou mais conta como 1, de 0 a 12
- Produces (`rescisao.ts`):

```ts
export type Motivo = 'semJustaCausa' | 'pedidoDemissao' | 'acordo' | 'justaCausa' | 'fimExperiencia';
export type Aviso = 'trabalhado' | 'indenizado' | 'naoCumprido';
export interface EntradaRescisao { salario: Centavos; admissao: string; desligamento: string; motivo: Motivo; aviso: Aviso; feriasVencidas: boolean; saldoFgts: Centavos | null; dependentes: number }
export interface LinhaVerba { chave: string; rotulo: string; valor: Centavos; aplicavel: boolean; explicacao?: string } // desconto tem valor negativo
export interface ResultadoRescisao {
  diasAviso: number; fimProjetado: string;
  verbas: LinhaVerba[];            // chaves: saldoSalario, avisoIndenizado, decimoTerceiro, feriasVencidas, tercoFeriasVencidas, feriasProporcionais, tercoFeriasProporcionais, inssSaldo, inssDecimo, irrfSaldo, irrfDecimo, descontoAviso
  bruto: Centavos; descontos: Centavos; liquido: Centavos; descontosExcedemBruto: boolean;
  fgts: { saldo: Centavos; estimado: boolean; multa: Centavos; saque: Centavos };
  seguroDesemprego: boolean;
}
export function validarRescisao(e: EntradaRescisao): ErroCampo[]
export function calcularRescisao(e: EntradaRescisao, tabela: TabelaLegal): ResultadoRescisao
```

Regras decididas (confirmar na Tarefa 9 e documentar em "Como calculamos"):

| Motivo | Aviso indenizado | 13º prop. | Férias prop. + 1/3 | Multa FGTS | Saque FGTS | Seguro |
|---|---|---|---|---|---|---|
| semJustaCausa | 100% | sim | sim | 40% | 100% + multa | sim |
| pedidoDemissao | não (desconto de 1 salário se `naoCumprido`) | sim | sim | 0 | 0 | não |
| acordo | 50% | sim | sim | 20% | 80% + multa | não |
| justaCausa | não | não | não | 0 | 0 | não |
| fimExperiencia | não | sim | sim | 0 | 100% | não |

Saldo de salário e férias vencidas (+1/3) valem em todos os motivos. Dias de aviso = `min(90, 30 + 3 × anosCompletos)`. `fimProjetado` = desligamento + dias de aviso quando há aviso indenizado (inteiro, inclusive no acordo); senão, o próprio desligamento. Avos de 13º e de férias contam até `fimProjetado`. Saldo de salário = `proporcional(salario, min(diasTrabalhadosNoMes, 30), 30)`, em que `diasTrabalhadosNoMes` conta, inclusive, do dia 1 do mês do desligamento (ou da admissão, se for no mesmo mês) até o desligamento. FGTS não informado = `porcentagem(salario, aliquota) × mesesCompletos(admissao, desligamento)` com `estimado: true`. Multa calculada sobre o saldo informado ou estimado. Incidência de INSS/IRRF por verba vem de `tabela.incidencias`; o 13º é tributado em separado do saldo de salário.

- [ ] **Step 1:** Testes que falham:

```ts
// datas.test.ts (acréscimos)
it('avos e anos', () => {
  expect(anosCompletos('2024-03-01', '2026-03-15')).toBe(2);
  expect(anosCompletos('2024-02-29', '2025-02-28')).toBe(0);
  expect(anosCompletos('2024-02-29', '2025-03-01')).toBe(1);
  expect(avosDecimo('2024-03-01', '2026-04-20')).toBe(4);
  expect(avosDecimo('2024-03-01', '2026-03-15')).toBe(3);
  expect(avosDecimo('2026-03-10', '2026-03-20')).toBe(0);   // 11 dias no mês
  expect(avosDecimo('2026-03-17', '2026-03-31')).toBe(1);   // 15 dias
  expect(avosFerias('2024-03-01', '2026-04-20')).toBe(2);
  expect(avosFerias('2024-03-01', '2026-03-15')).toBe(1);
  expect(avosFerias('2026-03-10', '2026-03-20')).toBe(0);
});

// rescisao.test.ts
const base: EntradaRescisao = { salario: 300000, admissao: '2024-03-01', desligamento: '2026-03-15', motivo: 'semJustaCausa', aviso: 'indenizado', feriasVencidas: false, saldoFgts: 600000, dependentes: 0 };
const verba = (r: ResultadoRescisao, chave: string) => r.verbas.find((v) => v.chave === chave)!;

it('sem justa causa, aviso indenizado', () => {
  const r = calcularRescisao(base, T);
  expect(r.diasAviso).toBe(36);
  expect(r.fimProjetado).toBe('2026-04-20');
  expect(verba(r, 'saldoSalario').valor).toBe(150000);
  expect(verba(r, 'avisoIndenizado').valor).toBe(360000);
  expect(verba(r, 'decimoTerceiro').valor).toBe(100000);
  expect(verba(r, 'feriasProporcionais').valor).toBe(50000);
  expect(verba(r, 'tercoFeriasProporcionais').valor).toBe(16667);
  expect(verba(r, 'inssSaldo').valor).toBe(-11382);
  expect(verba(r, 'inssDecimo').valor).toBe(-7500);
  expect(r).toMatchObject({ bruto: 676667, descontos: 18882, liquido: 657785, seguroDesemprego: true });
  expect(r.fgts).toEqual({ saldo: 600000, estimado: false, multa: 240000, saque: 840000 });
});
it('pedido de demissão, aviso trabalhado', () => {
  const r = calcularRescisao({ ...base, motivo: 'pedidoDemissao', aviso: 'trabalhado' }, T);
  expect(verba(r, 'avisoIndenizado').aplicavel).toBe(false);
  expect(verba(r, 'decimoTerceiro').valor).toBe(75000);
  expect(verba(r, 'feriasProporcionais').valor).toBe(25000);
  expect(verba(r, 'tercoFeriasProporcionais').valor).toBe(8333);
  expect(r.liquido).toBe(241326);
  expect(r.fgts).toMatchObject({ multa: 0, saque: 0 });
  expect(r.seguroDesemprego).toBe(false);
});
it('pedido de demissão com aviso não cumprido: desconto e líquido nunca negativo', () => {
  const r = calcularRescisao({ ...base, motivo: 'pedidoDemissao', aviso: 'naoCumprido' }, T);
  expect(verba(r, 'descontoAviso').valor).toBe(-300000);
  expect(r.liquido).toBe(0);
  expect(r.descontosExcedemBruto).toBe(true);
});
it('acordo: metade do aviso, multa de 20%, saque de 80%', () => {
  const r = calcularRescisao({ ...base, motivo: 'acordo' }, T);
  expect(verba(r, 'avisoIndenizado').valor).toBe(180000);
  expect(r.fgts).toMatchObject({ multa: 120000, saque: 600000 }); // 480000 + 120000
  expect(r.seguroDesemprego).toBe(false);
});
it('justa causa: só saldo e férias vencidas', () => {
  const r = calcularRescisao({ ...base, motivo: 'justaCausa', aviso: 'trabalhado', feriasVencidas: true }, T);
  expect(verba(r, 'decimoTerceiro').aplicavel).toBe(false);
  expect(verba(r, 'feriasProporcionais').aplicavel).toBe(false);
  expect(verba(r, 'feriasVencidas').valor).toBe(300000);
  expect(verba(r, 'tercoFeriasVencidas').valor).toBe(100000);
  expect(r.verbas.filter((v) => !v.aplicavel).every((v) => v.valor === 0 && !!v.explicacao)).toBe(true);
});
it('fim de experiência: sem aviso nem multa, saque total', () => {
  const r = calcularRescisao({ ...base, admissao: '2026-01-05', desligamento: '2026-04-04', motivo: 'fimExperiencia', aviso: 'trabalhado' }, T);
  expect(verba(r, 'avisoIndenizado').aplicavel).toBe(false);
  expect(r.fgts.multa).toBe(0);
  expect(r.fgts.saque).toBe(r.fgts.saldo);
});
it('FGTS não informado é estimado', () => {
  const r = calcularRescisao({ ...base, saldoFgts: null }, T);
  expect(r.fgts).toMatchObject({ saldo: 576000, estimado: true }); // 240,00 × 24 meses
});
it('bordas de data', () => {
  const r = calcularRescisao({ ...base, admissao: '2026-03-10', desligamento: '2026-03-20', aviso: 'trabalhado', saldoFgts: null }, T);
  expect(verba(r, 'saldoSalario').valor).toBe(110000);       // 10 a 20 de março → 11/30
  expect(verba(r, 'decimoTerceiro').valor).toBe(0);
  expect(r.diasAviso).toBe(30);
  const dia31 = calcularRescisao({ ...base, desligamento: '2026-03-31', aviso: 'trabalhado' }, T);
  expect(verba(dia31, 'saldoSalario').valor).toBe(300000);   // limitado a 30/30
});
it('aviso prévio limitado a 90 dias', () =>
  expect(calcularRescisao({ ...base, admissao: '1995-01-01' }, T).diasAviso).toBe(90));
it('valida', () => {
  const campos = (e: Partial<EntradaRescisao>) => validarRescisao({ ...base, ...e }).map((x) => x.campo);
  expect(campos({})).toEqual([]);
  expect(campos({ desligamento: '2024-02-01' })).toContain('desligamento'); // antes da admissão
  expect(campos({ admissao: '2026-02-30' })).toContain('admissao');
  expect(campos({ motivo: 'justaCausa', aviso: 'indenizado' })).toContain('aviso');
});
```

- [ ] **Step 2:** Run `npx vitest run src/lib/calc/datas.test.ts src/lib/calc/rescisao.test.ts` — Expected: FAIL.
- [ ] **Step 3:** Implementar os acréscimos de `datas.ts` e `rescisao.ts` conforme a tabela de regras. Verbas não aplicáveis ao motivo entram em `verbas` com `aplicavel: false`, `valor: 0` e `explicacao` em uma frase. `aviso: 'indenizado'` só é válido em `semJustaCausa` e `acordo`; `naoCumprido` só em `pedidoDemissao`.
- [ ] **Step 4:** Run — Expected: PASS. Depois `npm test` inteiro — Expected: PASS.
- [ ] **Step 5:** Commit `feat: add severance engine`.

---

### Task 9: Tabela legal de 2026 e casos oficiais

Esta tarefa exige acesso à internet. Se uma fonte oficial não puder ser consultada ou as fontes divergirem, **pare e reporte**; não preencha com valores de memória.

**Files:**
- Create: `src/data/legal/2026.ts`, `src/data/legal/index.ts`, `src/data/legal/2026.test.ts`, `docs/regras-legais-2026.md`

**Interfaces:**
- Produces: `TABELA_2026: TabelaLegal` e, em `index.ts`, `tabelaVigente(): TabelaLegal` e `TABELAS: Record<number, TabelaLegal>`.

- [ ] **Step 1:** Consultar as fontes oficiais e registrar em `docs/regras-legais-2026.md` (valor, norma, URL, data da consulta) cada item:
  - salário mínimo de 2026 (decreto no planalto.gov.br);
  - tabela de contribuição do INSS de 2026 (portaria interministerial MPS/MF, gov.br);
  - tabela mensal do IRRF de 2026, dedução por dependente e desconto simplificado (Receita Federal, gov.br/receitafederal);
  - regra de redução do imposto da Lei 15.270/2025: limites, valor máximo e fórmula (planalto.gov.br), e se ela e o desconto simplificado se aplicam ao 13º e às férias (→ `regrasVerba`);
  - incidência de INSS e IRRF em aviso prévio indenizado, férias indenizadas, abono pecuniário e 13º na rescisão (→ `incidencias`);
  - regras da tabela de motivos da Tarefa 8 (CLT arts. 477 a 484-A, 487; Lei 12.506/2011; Lei 8.036/1990; Lei 7.998/1990). Se alguma regra da tabela estiver errada, corrija `rescisao.ts`, seus testes e reporte a mudança.
- [ ] **Step 2:** Escrever `2026.ts` com esses valores e `fonte`/`fontes` preenchidos (`conferidoEm` = data da consulta).
- [ ] **Step 3:** Escrever `2026.test.ts`:
  - testes estruturais: faixas de INSS e IRRF em ordem crescente e contíguas; alíquotas entre 0 e 1; toda `Fonte.url` começa com `https://` e termina em domínio `gov.br`; `conferidoEm` é data válida;
  - **casos oficiais** de salário líquido com a `TABELA_2026` para os brutos: salário mínimo, R$ 3.000, R$ 5.000, R$ 5.000,01, R$ 6.000, R$ 7.350, R$ 7.350,01, R$ 10.000 e o teto do INSS. O INSS e o IRRF esperados de cada caso são calculados à mão a partir das tabelas publicadas (o cálculo fica escrito em `docs/regras-legais-2026.md`) e conferidos com o simulador de alíquota efetiva da Receita Federal quando ele cobrir o caso. Os valores esperados entram no teste como literais.
- [ ] **Step 4:** Run `npm test` — Expected: PASS. Se um caso oficial divergir do motor em 1 centavo por causa de arredondamento (por faixa × parcela a deduzir), ajustar o motor para reproduzir o valor oficial, atualizar os testes das Tarefas 3 a 8 afetados e registrar a decisão no documento.
- [ ] **Step 5:** Commit `feat: add 2026 legal tables with official sources and reference cases`.

---

### Task 10: Conteúdo, layout base, cabeçalho, rodapé e tema

**Files:**
- Create: `src/data/assuntos.ts`, `src/content.config.ts`, `src/content/ferramentas/*.md` (todas as ferramentas do roadmap, só frontmatter, `publicada: false`), `src/layouts/Base.astro`, `src/components/site/{Cabecalho,Rodape,Icone,AlternadorTema,EspacoAnuncio}.astro`, `src/lib/ferramentas.ts`, `tests/e2e/base.spec.ts`
- Modify: `src/pages/index.astro`

**Interfaces:**
- Produces (`assuntos.ts`): `type AssuntoSlug = 'trabalho' | 'mei' | 'financas' | 'documentos'`; `ASSUNTOS: { slug: AssuntoSlug; nome: string; cor: string /* classe do token */; descricao: string; intro: string }[]` com nomes "Trabalho e CLT", "MEI e negócios", "Finanças do dia a dia", "Documentos e fiscal".
- Produces (esquema da coleção `ferramentas`, validado com Zod): `titulo`, `tituloConversa`, `descricao` (até 160 caracteres), `assunto: AssuntoSlug`, `slug`, `icone` (nome Lucide), `publicada: boolean`, `destaque: boolean`, `ordem: number`, `palavrasChave: string[]`, e — obrigatórios quando `publicada` é true — `faq: {pergunta, resposta}[]` (mínimo 3), `fontes: {nome, url}[]` (mínimo 1), `atualizadoEm: date`.
- Produces (`ferramentas.ts`): `listarFerramentas(): Promise<Ferramenta[]>` (ordenadas por `ordem`), `publicadas()`, `doAssunto(slug)`, `relacionadas(ferramenta, n = 3)`, `urlFerramenta(f): string` → `/${assunto}/${slug}/`.
- Produces (`Base.astro`): props `{ titulo: string; descricao: string; canonica?: string; imagemOg?: string; noindex?: boolean; jsonLd?: object[] }`; renderiza `<html lang="pt-BR">`, metadados, script embutido que aplica `data-tema` antes da pintura, link "Pular para o conteúdo", `Cabecalho`, `<main id="conteudo">`, `Rodape`.
- Produces: `Icone.astro` props `{ nome: string; tamanho?: number }` (SVG embutido do `lucide-static`, `aria-hidden`); `EspacoAnuncio.astro` props `{ posicao: 'resultado' | 'texto' }`, não renderiza nada quando `SITE.anuncios` é false.

- [ ] **Step 1:** Escrever `assuntos.ts`, `content.config.ts` e um arquivo de conteúdo por ferramenta dos ciclos 1 a 5 (lista na seção 12 da spec; CPF, CNPJ, PIS/PASEP, CNH e Inscrição Estadual são arquivos separados), todos com `publicada: false`.
- [ ] **Step 2:** Escrever o teste e2e que falha:

```ts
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
});
test('menu no celular abre e fecha', async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto('/');
  await page.getByRole('button', { name: 'Abrir menu' }).click();
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Trabalho e CLT' })).toBeVisible();
});
```

- [ ] **Step 3:** Run `npm run build && npm run test:e2e` — Expected: FAIL.
- [ ] **Step 4:** Implementar `Base.astro`, `Cabecalho` (logotipo "mão na roda", navegação pelos 4 assuntos, menu recolhido com `<details>` ou botão no celular, alternador de tema), `Rodape` (assuntos, ferramentas publicadas, institucionais, frase de privacidade), `AlternadorTema` (botão com `aria-label` "Alternar tema claro/escuro", grava `localStorage.tema`), `Icone`, `EspacoAnuncio`; usar `Base` na home provisória. O projeto `celular` do Playwright deve ter `isMobile: true`.
- [ ] **Step 5:** Run `npm run check && npm run build && npm run test:e2e` — Expected: PASS.
- [ ] **Step 6:** Commit `feat: add content collection, base layout, header, footer and theme toggle`.

---

### Task 11: Biblioteca de componentes e estado na URL

**Files:**
- Create: `src/lib/estado-url.ts`, `src/lib/estado-url.test.ts`, `src/components/ui/{CampoMoeda,CampoNumero,CampoData,Seletor,CartaoResultado,LinhaDetalhe,BotaoCopiar,BotaoCompartilhar,NumeroAnimado}.svelte`, `src/pages/dev/componentes.astro` (vitrine, `noindex`, fora do sitemap), `tests/e2e/componentes.spec.ts`

**Interfaces:**
- Produces (`estado-url.ts`):

```ts
export type CampoEsquema =
  | { tipo: 'moeda' } | { tipo: 'inteiro'; min: number; max: number }
  | { tipo: 'data' } | { tipo: 'opcao'; opcoes: readonly string[] } | { tipo: 'booleano' };
export type Esquema = Record<string, CampoEsquema>;
export function lerEstado(busca: string, esquema: Esquema): Record<string, unknown> // só chaves válidas
export function montarBusca(valores: Record<string, unknown>, esquema: Esquema): string // "?bruto=5000.50&dependentes=2"; omite vazio/null/false
```

Moeda na URL em reais com ponto decimal (`5000.50`), convertida para `Centavos`; booleano como `1`.

- Produces (props dos componentes Svelte 5, todos com `id` e rótulo associado):
  - `CampoMoeda { rotulo; valor: Centavos | null (bindable); erro?: string; ajuda?: string; opcional?: boolean }` — `inputmode="decimal"`, prefixo "R$", formata ao sair do campo, aceita os formatos do `parseMoeda`; acima de `VALOR_MAXIMO` mostra "Valor acima do limite de R$ 10 milhões".
  - `CampoNumero { rotulo; valor: number | null (bindable); min; max; erro? }` — `inputmode="numeric"`, botões − e +.
  - `CampoData { rotulo; valor: string | null (bindable); erro? }` — `<input type="date">`.
  - `Seletor { rotulo; valor: string (bindable); opcoes: { valor; rotulo }[] }` — grupo de botões de rádio estilizados.
  - `CartaoResultado { rotulo; valor: Centavos; children }` — região `aria-live="polite"`, valor com `NumeroAnimado`.
  - `LinhaDetalhe { rotulo; valor: Centavos | string; negativo?: boolean; detalhe?: string; inativa?: boolean }`.
  - `BotaoCopiar { texto: string }` — feedback "Copiado!".
  - `BotaoCompartilhar { url: string; titulo: string }` — `navigator.share` quando existir, senão copia o link.
  - `NumeroAnimado { valor: Centavos }` — conta até o valor em cerca de 400 ms; sem animação com `prefers-reduced-motion`.
- Erros aparecem abaixo do campo, ligados por `aria-describedby`, com `aria-invalid`.

- [ ] **Step 1:** Testes de unidade que falham:

```ts
const E = { bruto: { tipo: 'moeda' }, dependentes: { tipo: 'inteiro', min: 0, max: 20 }, inicio: { tipo: 'data' },
  motivo: { tipo: 'opcao', opcoes: ['a', 'b'] }, vender: { tipo: 'booleano' } } as const;
it('lê valores válidos', () =>
  expect(lerEstado('?bruto=5000.50&dependentes=2&inicio=2026-03-01&motivo=b&vender=1', E))
    .toEqual({ bruto: 500050, dependentes: 2, inicio: '2026-03-01', motivo: 'b', vender: true }));
it.each(['?bruto=1e30', '?bruto=abc', '?bruto=-5', '?bruto=99999999999', '?dependentes=-3', '?dependentes=2.5',
  '?dependentes=21', '?inicio=2026-02-30', '?motivo=z', '?desconhecido=1', '', '?bruto='])('ignora %s', (b) =>
  expect(lerEstado(b, E)).toEqual({}));
it('mantém os válidos e descarta os inválidos', () =>
  expect(lerEstado('?bruto=3000&dependentes=abc', E)).toEqual({ bruto: 300000 }));
it('monta e relê', () => {
  const busca = montarBusca({ bruto: 500050, dependentes: 0, inicio: null, vender: false, motivo: 'a' }, E);
  expect(busca).toBe('?bruto=5000.50&dependentes=0&motivo=a');
  expect(lerEstado(busca, E)).toEqual({ bruto: 500050, dependentes: 0, motivo: 'a' });
});
```

- [ ] **Step 2:** Run `npx vitest run src/lib/estado-url.test.ts` — Expected: FAIL. Implementar `estado-url.ts`. Run — Expected: PASS.
- [ ] **Step 3:** Escrever o e2e da vitrine que falha: em `/dev/componentes/`, digitar `5000,5` no campo de moeda e sair → o campo mostra `5.000,50`; digitar `abc` → campo vazio, sem "NaN" em nenhum lugar da página; digitar `99999999999` → mensagem do limite visível; os botões − e + do `CampoNumero` respeitam `min`/`max`; todo campo é alcançável por Tab e tem nome acessível; nenhum alvo de toque com menos de 44 px de altura.
- [ ] **Step 4:** Implementar os componentes no estilo da spec (contorno `tinta`, `rounded-campo`, `shadow-dura` em cartões e botões com deslocamento ao pressionar) e a página de vitrine mostrando cada um nos temas claro e escuro.
- [ ] **Step 5:** Run `npm run build && npm run test:e2e` — Expected: PASS. Conferir visualmente a vitrine em 375, 768 e 1280 px nos dois temas (capturas de tela do Playwright).
- [ ] **Step 6:** Commit `feat: add shared UI components and URL state helper`.

---

### Task 12: Template de ferramenta e página do salário líquido

**Files:**
- Create: `src/layouts/Ferramenta.astro`, `src/components/site/{Faq,Trilha,CartaoFerramenta}.astro`, `src/lib/seo.ts`, `src/lib/seo.test.ts`, `src/components/ferramentas/SalarioLiquido.svelte`, `src/pages/trabalho/salario-liquido/index.astro`, `tests/e2e/salario-liquido.spec.ts`
- Modify: `src/content/ferramentas/salario-liquido.md` (conteúdo completo, `publicada: true`, `destaque: true`)

**Interfaces:**
- Consumes: `calcularSalarioLiquido`, `validarSalario`, `tabelaVigente`, componentes de `ui/`, `lerEstado`, `montarBusca`, `Base.astro`, `relacionadas`.
- Produces (`seo.ts`): `jsonLdFerramenta(f, url)` (`WebApplication`, `applicationCategory: 'FinanceApplication'`, `offers.price: '0'`, `inLanguage: 'pt-BR'`), `jsonLdFaq(faq)` (`FAQPage`), `jsonLdTrilha(itens: {nome, url}[])` (`BreadcrumbList`), `jsonLdOrganizacao()`.
- Produces (`Ferramenta.astro`): props `{ ferramenta: Ferramenta; titulo?: string; descricao?: string; canonica?: string }`, slots `default` (a calculadora), `apos-resultado` e `extra` (entre a calculadora e "Como calculamos"). Renderiza, nesta ordem: trilha; H1 (`tituloConversa` ou `titulo` da prop) e descrição; slot; `EspacoAnuncio posicao="resultado"`; slot `extra`; "Como calculamos" (corpo do Markdown) com `EspacoAnuncio posicao="texto"`; fontes e "Atualizado em"; FAQ (`<details>`); relacionadas; aviso de estimativa; `<noscript>` com "Esta calculadora precisa de JavaScript ativado."
- Produces (`SalarioLiquido.svelte`): props `{ tabela: TabelaLegal; inicial?: Partial<EntradaSalario> }`; montado com `client:load`. Lê a URL ao montar (URL tem precedência sobre `inicial`), atualiza o resultado a cada digitação e mantém a URL em dia com `history.replaceState`.

- [ ] **Step 1:** Teste de unidade de `seo.ts` que falha: cada função devolve objeto com `@context: 'https://schema.org'` e o `@type` indicado; `jsonLdFaq` gera um `Question` por item; `jsonLdTrilha` numera `position` a partir de 1. Implementar. Run `npx vitest run src/lib/seo.test.ts` — Expected: PASS.
- [ ] **Step 2:** Escrever o e2e que falha:

```ts
test('calcula enquanto digita e detalha', async ({ page }) => {
  await page.goto('/trabalho/salario-liquido/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByLabel('Salário bruto').fill('5000');
  const resultado = page.getByRole('region', { name: /resultado/i });
  await expect(resultado).toContainText('R$');
  await expect(resultado).toContainText('INSS');
  await expect(resultado).toContainText('Imposto de Renda');
  await expect(page).toHaveURL(/bruto=5000/);
});
test('vazio e zero não mostram resultado nem erro', async ({ page }) => {
  await page.goto('/trabalho/salario-liquido/');
  await expect(page.getByRole('region', { name: /resultado/i })).toHaveCount(0);
  await page.getByLabel('Salário bruto').fill('0');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText('NaN');
});
test('link compartilhado preenche; lixo é ignorado', async ({ page }) => {
  await page.goto('/trabalho/salario-liquido/?bruto=6000&dependentes=2');
  await expect(page.getByLabel('Salário bruto')).toHaveValue('6.000,00');
  await page.goto('/trabalho/salario-liquido/?bruto=1e30&dependentes=-3');
  await expect(page.getByLabel('Salário bruto')).toHaveValue('');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
test('descontos acima do bruto mostram R$ 0,00 e explicação', async ({ page }) => {
  await page.goto('/trabalho/salario-liquido/?bruto=2000&outros=9000');
  await expect(page.getByRole('region', { name: /resultado/i })).toContainText('R$ 0,00');
  await expect(page.getByText(/descontos .* maiores que o salário/i)).toBeVisible();
});
test('estrutura da página', async ({ page }) => {
  await page.goto('/trabalho/salario-liquido/');
  await expect(page.getByRole('navigation', { name: 'Trilha' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Como calculamos' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Perguntas frequentes' })).toBeVisible();
  expect(await page.locator('script[type="application/ld+json"]').count()).toBeGreaterThanOrEqual(3);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://maonaroda.com.br/trabalho/salario-liquido/');
});
test('computador: resultado ao lado do formulário', async ({ page, viewport }) => {
  test.skip(viewport!.width < 1024);
  await page.goto('/trabalho/salario-liquido/?bruto=5000');
  const form = await page.getByLabel('Salário bruto').boundingBox();
  const res = await page.getByRole('region', { name: /resultado/i }).boundingBox();
  expect(res!.x).toBeGreaterThan(form!.x + form!.width - 1);
});
```

- [ ] **Step 3:** Run `npm run build && npm run test:e2e` — Expected: FAIL.
- [ ] **Step 4:** Implementar `Trilha` (`<nav aria-label="Trilha">`), `Faq`, `CartaoFerramenta` (props `{ ferramenta; grande?: boolean }`; "em breve" sem link quando `publicada` é false), `Ferramenta.astro` e `SalarioLiquido.svelte`. Campos: "Salário bruto", "Dependentes", "Pensão alimentícia" (opcional), "Outros descontos" (opcional, chave de URL `outros`). Resultado em `<section aria-label="Resultado">`: líquido em destaque; linhas de INSS (uma por faixa, recolhíveis), IRRF com o método aplicado e a redução quando houver ("isento" quando zero), pensão, outros descontos, alíquotas efetivas; barra de proporção líquido/descontos; copiar e compartilhar. Layout: uma coluna no celular; a partir de 1024 px, duas colunas com o resultado `position: sticky`.
- [ ] **Step 5:** Escrever o conteúdo de `salario-liquido.md`: `tituloConversa: "Quanto cai na sua conta?"`; "Como calculamos" explicando INSS progressivo, base do IRRF, simplificado × deduções legais e a redução de 2026, com um exemplo numérico gerado a partir da `TABELA_2026`; ao menos 5 perguntas frequentes; fontes copiadas de `docs/regras-legais-2026.md`.
- [ ] **Step 6:** Run `npm run check && npm run build && npm test && npm run test:e2e` — Expected: PASS. Conferir capturas em 375, 768 e 1280 px, claro e escuro.
- [ ] **Step 7:** Commit `feat: add tool page template and net salary calculator`.

---

### Task 13: Página do décimo terceiro

**Files:**
- Create: `src/components/ferramentas/DecimoTerceiro.svelte`, `src/pages/trabalho/decimo-terceiro.astro`, `tests/e2e/decimo-terceiro.spec.ts`
- Modify: `src/content/ferramentas/decimo-terceiro.md` (`publicada: true`, `destaque: true`)

**Interfaces:**
- Consumes: `calcularDecimoTerceiro`, `validarDecimo`, `Ferramenta.astro`, componentes `ui/`, `estado-url`.
- Produces: `DecimoTerceiro.svelte` props `{ tabela: TabelaLegal }`. Chaves de URL: `salario`, `meses`, `dependentes`, `adicionais`.

- [ ] **Step 1:** E2E que falha: em `/trabalho/decimo-terceiro/`, preencher "Salário bruto" 3000 e "Meses trabalhados no ano" 6 → resultado mostra "1ª parcela" com `R$ 750,00`, "2ª parcela", "Total líquido" e as datas "30 de novembro" e "20 de dezembro"; "Meses trabalhados" começa em 12; valor 13 no campo de meses é impedido pelo `max`; `?salario=3000&meses=6` preenche os campos; H1, "Como calculamos" e FAQ presentes.
- [ ] **Step 2:** Run — Expected: FAIL.
- [ ] **Step 3:** Implementar componente e página com o mesmo padrão de layout da Tarefa 12; campo "Média mensal de horas extras e comissões" opcional. Escrever o conteúdo (`tituloConversa: "Quanto vem de 13º este ano?"`, regra dos 15 dias, parcelas, tributação separada, ao menos 4 perguntas, fontes).
- [ ] **Step 4:** Run `npm run build && npm run test:e2e` — Expected: PASS; capturas nas três larguras.
- [ ] **Step 5:** Commit `feat: add 13th salary calculator page`.

---

### Task 14: Página de férias

**Files:**
- Create: `src/components/ferramentas/Ferias.svelte`, `src/pages/trabalho/ferias.astro`, `tests/e2e/ferias.spec.ts`
- Modify: `src/content/ferramentas/ferias.md` (`publicada: true`)

**Interfaces:**
- Consumes: `calcularFerias`, `validarFerias`, `formatarData`.
- Produces: `Ferias.svelte` props `{ tabela }`. Chaves de URL: `salario`, `dias`, `vender`, `adiantar13`, `dependentes`, `adicionais`, `inicio`.

- [ ] **Step 1:** E2E que falha: salário 1500, 20 dias, vender 10 → linhas "Férias" `R$ 1.000,00`, "1/3 constitucional" `R$ 333,33`, "Abono pecuniário" `R$ 500,00`; marcar "Adiantar a 1ª parcela do 13º" acrescenta `R$ 750,00`; informar início 01/03/2026 mostra "Pagamento até 27/02/2026"; 25 dias + vender 10 mostra erro ao lado de "Dias para vender", mantém os valores digitados e oculta o resultado; `?salario=1500&dias=20&vender=10` preenche.
- [ ] **Step 2:** Run — Expected: FAIL.
- [ ] **Step 3:** Implementar ("Dias de férias" padrão 30; "Dias para vender" padrão 0) e escrever o conteúdo (`tituloConversa: "Quanto você recebe nas férias?"`, 1/3, abono sem imposto, prazo de pagamento, fracionamento, ao menos 4 perguntas, fontes).
- [ ] **Step 4:** Run `npm run build && npm run test:e2e` — Expected: PASS; capturas nas três larguras.
- [ ] **Step 5:** Commit `feat: add vacation pay calculator page`.

---

### Task 15: Página de rescisão

**Files:**
- Create: `src/components/ferramentas/Rescisao.svelte`, `src/pages/trabalho/rescisao.astro`, `tests/e2e/rescisao.spec.ts`
- Modify: `src/content/ferramentas/rescisao.md` (`publicada: true`, `destaque: true`)

**Interfaces:**
- Consumes: `calcularRescisao`, `validarRescisao`, tipos `Motivo`, `Aviso`.
- Produces: `Rescisao.svelte` props `{ tabela }`. Chaves de URL: `salario`, `admissao`, `desligamento`, `motivo`, `aviso`, `vencidas`, `fgts`, `dependentes`.

- [ ] **Step 1:** E2E que falha:
  - salário 3000, admissão 01/03/2024, desligamento 15/03/2026, "Demissão sem justa causa", aviso "Indenizado", FGTS 6000 → "Aviso prévio indenizado (36 dias)" `R$ 3.600,00`, "Multa de 40% do FGTS" `R$ 2.400,00`, texto de direito ao seguro-desemprego;
  - trocar para "Pedido de demissão" → a opção "Indenizado" some, o aviso volta para "Trabalhado", a linha do aviso indenizado aparece esmaecida com explicação, multa `R$ 0,00`;
  - "Pedido de demissão" com aviso "Não cumprido" → total `R$ 0,00` e explicação visível;
  - FGTS vazio → saldo com o selo "estimativa";
  - desligamento anterior à admissão → erro ao lado de "Data de desligamento", resultado oculto, campos preservados;
  - link com os oito parâmetros preenche tudo.
- [ ] **Step 2:** Run — Expected: FAIL.
- [ ] **Step 3:** Implementar. Rótulos dos motivos: "Demissão sem justa causa", "Pedido de demissão", "Acordo entre as partes", "Demissão por justa causa", "Fim do contrato de experiência". As opções de aviso dependem do motivo (Tarefa 8). Resultado em dois blocos: "Você recebe da empresa" (verbas e descontos, total líquido) e "FGTS" (saldo, multa, quanto pode sacar), mais a linha do seguro-desemprego. Escrever o conteúdo (`tituloConversa: "Quanto você recebe na rescisão?"`, uma seção por motivo, aviso prévio proporcional, avos, ao menos 6 perguntas, fontes).
- [ ] **Step 4:** Run `npm run build && npm run test:e2e` — Expected: PASS; capturas nas três larguras.
- [ ] **Step 5:** Commit `feat: add severance calculator page`.

---

### Task 16: Páginas por faixa salarial

**Files:**
- Create: `src/data/faixas-salariais.ts`, `src/data/faixas-salariais.test.ts`, `src/pages/trabalho/salario-liquido/[faixa].astro`, `tests/e2e/faixas.spec.ts`
- Modify: `src/pages/trabalho/salario-liquido/index.astro` (lista de links para as faixas)

**Interfaces:**
- Consumes: `tabelaVigente`, `calcularSalarioLiquido`, `calcularDecimoTerceiro`, `calcularFerias`, `Ferramenta.astro` (slot `extra`), `SalarioLiquido.svelte` (`inicial`).
- Produces: `interface Faixa { slug: string; valor: Centavos; rotulo: string }`; `listarFaixas(tabela: TabelaLegal): Faixa[]` — salário mínimo (`slug: 'salario-minimo'`) mais R$ 1.500 a R$ 10.000 de 500 em 500 e R$ 11.000 a R$ 20.000 de 1.000 em 1.000 (`slug` = valor em reais, ex. `'5000'`), sem duplicar o salário mínimo se coincidir; `vizinhas(faixa, todas): { anterior?: Faixa; proxima?: Faixa }`.

- [ ] **Step 1:** Teste de unidade que falha: `listarFaixas(TABELA_TESTE)` tem 29 itens, o primeiro é `salario-minimo` com `valor: 141200`, contém `'5000'` e `'20000'`, não contém `'10500'`, está em ordem crescente de valor e sem slugs repetidos; `vizinhas` da primeira não tem `anterior`.
- [ ] **Step 2:** Implementar. Run `npx vitest run src/data/faixas-salariais.test.ts` — Expected: PASS.
- [ ] **Step 3:** E2E que falha, em `/trabalho/salario-liquido/5000/`: H1 contém "R$ 5.000" e o ano vigente; "Salário bruto" já vem `5.000,00` e o resultado está visível; existe uma tabela de descontos em HTML (presente com JavaScript desativado); links para `/trabalho/salario-liquido/4500/` e `/5500/`; seção "No ano" com 13º e férias; canônica aponta para a própria URL; `<title>` diferente do da página `/3000/`. Em `/trabalho/salario-liquido/salario-minimo/` o H1 menciona "salário mínimo". `/trabalho/salario-liquido/` tem links para todas as faixas.
- [ ] **Step 4:** Implementar `[faixa].astro` com `getStaticPaths` sobre `listarFaixas(tabelaVigente())`. Todo número da página é calculado no build pelos motores. Título: "Salário líquido de R$ X em {ano}: quanto cai na conta"; visão anual = 11 salários líquidos + férias líquidas de 30 dias + 13º líquido.
- [ ] **Step 5:** Run `npm run build && npm run test:e2e` — Expected: PASS.
- [ ] **Step 6:** Commit `feat: add programmatic salary bracket pages`.

---

### Task 17: Home, busca, páginas de assunto e 404

**Files:**
- Create: `src/lib/busca.ts`, `src/lib/busca.test.ts`, `src/pages/busca.json.ts`, `src/components/site/Busca.svelte`, `src/pages/[assunto]/index.astro`, `src/pages/404.astro`, `tests/e2e/home.spec.ts`
- Modify: `src/pages/index.astro`

**Interfaces:**
- Produces (`busca.ts`): `interface ItemBusca { titulo: string; descricao: string; url: string; assunto: AssuntoSlug; palavras: string[] }`; `normalizar(texto: string): string` (minúsculas, sem acentos, espaços colapsados); `buscar(consulta: string, itens: ItemBusca[], limite = 6): ItemBusca[]` — todas as palavras da consulta devem aparecer em título, descrição ou palavras-chave; casamento no título vem primeiro; consulta vazia devolve `[]`.
- Produces: `/busca.json` com as ferramentas publicadas; `Busca.svelte` (combobox acessível: `role="combobox"`, lista `role="listbox"`, setas e Enter; carrega `/busca.json` no primeiro foco; sem resultado mostra "Nada encontrado. Veja as mais usadas:" e as ferramentas em destaque).

- [ ] **Step 1:** Unidade que falha:

```ts
const itens = [
  { titulo: 'Salário líquido', descricao: 'Quanto cai na conta', url: '/a/', assunto: 'trabalho', palavras: ['inss', 'irrf', 'holerite'] },
  { titulo: 'Rescisão', descricao: 'Demissão e FGTS', url: '/b/', assunto: 'trabalho', palavras: ['demissao', 'acerto'] },
  { titulo: 'Décimo terceiro', descricao: '13º salário', url: '/c/', assunto: 'trabalho', palavras: ['13', 'gratificacao'] },
] as ItemBusca[];
it('normaliza', () => expect(normalizar('  Rescisão  TRABALHISTA ')).toBe('rescisao trabalhista'));
it('busca sem acento, por palavra-chave e por várias palavras', () => {
  expect(buscar('rescisao', itens)[0].url).toBe('/b/');
  expect(buscar('HOLERITE', itens)[0].url).toBe('/a/');
  expect(buscar('salario decimo', itens).map((i) => i.url)).toEqual(['/c/']);
  expect(buscar('salario', itens)[0].url).toBe('/a/'); // título antes de descrição
  expect(buscar('', itens)).toEqual([]);
  expect(buscar('xyz', itens)).toEqual([]);
});
```

- [ ] **Step 2:** Implementar `busca.ts`. Run `npx vitest run src/lib/busca.test.ts` — Expected: PASS.
- [ ] **Step 3:** E2E que falha: na home, H1 visível e campo "O que você precisa calcular?"; digitar "rescisao" lista "Rescisão" e Enter leva a `/trabalho/rescisao/`; digitar "zzzz" mostra "Nada encontrado"; seção "Mais usadas" com 3 cartões e o primeiro maior; seção "Por assunto" com 4 cartões e contagem; `/trabalho/` lista as 4 ferramentas com link e as demais com "Em breve" sem link; `/mei/` responde 200, tem `meta robots` com `noindex` e nenhum link de ferramenta; uma URL inexistente mostra a 404 com a busca.
- [ ] **Step 4:** Implementar a home conforme a seção 4.2 da spec (faixa amarela com H1 "Resolva a burocracia em 10 segundos.", subtítulo "Calculadoras e geradores grátis, sem cadastro.", busca e atalhos; "Mais usadas"; "Por assunto"; faixa de confiança com quatro itens: grátis, sem cadastro, seus dados não saem do navegador, regras atualizadas; `jsonLdOrganizacao`), `[assunto]/index.astro` (H1 = nome do assunto, `intro`, grade; `noindex` quando o assunto não tem ferramenta publicada) e `404.astro`.
- [ ] **Step 5:** Run `npm run build && npm run test:e2e` — Expected: PASS; capturas da home e de `/trabalho/` nas três larguras e nos dois temas.
- [ ] **Step 6:** Commit `feat: add home page, search, subject pages and 404`.

---

### Task 18: Institucionais, sitemap, robots, imagens de compartilhamento e cabeçalhos

**Files:**
- Create: `src/pages/{sobre,metodologia,privacidade}.astro`, `src/pages/robots.txt.ts`, `src/pages/og/[...slug].png.ts`, `src/lib/og.ts`, `public/_headers`, `public/favicon.svg`, `tests/e2e/seo.spec.ts`
- Modify: `astro.config.mjs` (filtro do sitemap), `src/layouts/Base.astro` (Open Graph, Twitter Card, snippet do Web Analytics)

**Interfaces:**
- Produces: `/og/{caminho}.png` 1200×630 para home, assuntos, ferramentas publicadas e faixas (fundo `marca`, título em Bricolage Grotesque, logotipo, faixa da cor do assunto), gerada com Satori + Resvg a partir dos arquivos de fonte locais; `Base.astro` usa por padrão a imagem correspondente à rota.
- Produces: `SITE.analyticsToken?: string` em `config.ts`; o snippet do Cloudflare Web Analytics só é emitido quando o token existe.

- [ ] **Step 1:** E2E que falha: `/sitemap-index.xml` responde 200; o sitemap contém `/trabalho/rescisao/` e `/trabalho/salario-liquido/5000/` e não contém `/mei/`, `/dev/` nem `/404`; `/robots.txt` contém `Sitemap: https://maonaroda.com.br/sitemap-index.xml`; a página de rescisão tem `og:title`, `og:image` terminando em `.png` (que responde 200 com `content-type` de imagem) e `twitter:card` = `summary_large_image`; `/sobre/`, `/metodologia/` e `/privacidade/` têm um H1 cada; nenhuma página dispara requisição a domínio de terceiros (interceptar requisições na home e em uma ferramenta).
- [ ] **Step 2:** Run — Expected: FAIL.
- [ ] **Step 3:** Implementar. `/metodologia/` lista todas as fontes de `tabelaVigente().fontes` com data de conferência e descreve o processo de atualização. `/privacidade/` declara em linguagem simples: nada do que é digitado é enviado; medição sem cookies pelo Cloudflare Web Analytics; sem anúncios no momento. `/sobre/` descreve o site; o parágrafo "quem mantém" fica com um texto neutro ("O Mão na Roda é um projeto independente.") **e a tarefa reporta ao proprietário que esse texto precisa ser fornecido**. `_headers`: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy` restritiva, CSP permitindo apenas a própria origem mais `static.cloudflareinsights.com` (script) e `cloudflareinsights.com` (connect), e `Cache-Control: public, max-age=31536000, immutable` para `/_astro/*`. Scripts embutidos (tema, JSON-LD) devem ser compatíveis com a CSP escolhida (hash ou arquivo externo).
- [ ] **Step 4:** Run `npm run build && npm run test:e2e` — Expected: PASS.
- [ ] **Step 5:** Commit `feat: add institutional pages, sitemap, OG images and security headers`.

---

### Task 19: Portão de qualidade e guia de publicação

**Files:**
- Create: `tests/e2e/qualidade.spec.ts`, `scripts/verificar-links.mjs`, `lighthouserc.json`, `docs/publicacao.md`, `README.md`
- Modify: `package.json` (scripts `verificar:links`, `lighthouse`, `verificar`)

**Interfaces:**
- Produces: `npm run verificar` = `check` + `test` + `build` + `verificar:links` + `test:e2e` + `lighthouse`.

- [ ] **Step 1:** Escrever `qualidade.spec.ts` percorrendo as páginas-tipo (`/`, `/trabalho/`, as 4 ferramentas com entradas preenchidas via URL, `/trabalho/salario-liquido/5000/`, `/sobre/`, 404) nos três projetos e nos dois temas, verificando em cada uma: zero violações `serious`/`critical` do axe (WCAG 2.1 A e AA); `scrollWidth <= innerWidth`; exatamente um H1; nenhum erro no console; nenhum texto "NaN", "undefined" ou "Invalid Date".
- [ ] **Step 2:** Escrever `verificar-links.mjs`: percorre os HTML de `dist/`, resolve cada `href`/`src` interno e sai com código 1 listando os que não existem.
- [ ] **Step 3:** Configurar o Lighthouse CI (`@lhci/cli`, modo celular) sobre `dist/` para as páginas-tipo com asserções mínimas de 0,95 em desempenho, acessibilidade, boas práticas e SEO.
- [ ] **Step 4:** Run `npm run verificar` — Expected: tudo PASS. Corrigir o que falhar na tarefa dona do código (contraste, tamanho de toque, peso de fonte ou de JavaScript) e rodar de novo até passar.
- [ ] **Step 5:** Remover `/dev/componentes/` do build de produção (gerar só em `npm run dev`) e confirmar que `npm run verificar` continua passando.
- [ ] **Step 6:** Escrever `docs/publicacao.md` para o proprietário, em passos numerados e sem jargão: criar o repositório no GitHub e enviar o código; no painel da Cloudflare, Workers & Pages → criar projeto Pages conectado ao repositório (comando `npm run build`, pasta `dist`, variável `NODE_VERSION=22`); associar o domínio `maonaroda.com.br`; ativar o Web Analytics e colar o token em `src/config.ts`; cadastrar o site no Google Search Console e enviar o sitemap; como atualizar as tabelas quando a lei mudar (criar `src/data/legal/2027.ts`, rodar `npm run verificar`). `README.md` curto com os comandos e a estrutura de pastas.
- [ ] **Step 7:** Commit `chore: add quality gate and deployment guide`.
