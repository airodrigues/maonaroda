# AGENTS.md

Guia para agentes de IA que forem trabalhar neste repositório.

## O projeto

`maonarodaweb.com.br` é um site estático de calculadoras gratuitas para o público brasileiro (salário líquido, 13º, férias, rescisão e, nos próximos ciclos, finanças, documentos e MEI). Não tem backend: tudo é calculado no navegador e nada do que a pessoa digita sai dele.

Leia antes de mexer:

- **Spec (autoridade):** `docs/superpowers/specs/2026-11-10-maonaroda-fundacao-clt-design.md`
- **Plano de implementação do ciclo 1 (19 tarefas):** `docs/superpowers/plans/2026-11-10-maonaroda-fundacao-clt.md`
- **Regras legais e fontes oficiais:** `docs/regras-legais-2026.md`

Se o plano e a spec divergirem, vale a spec.

## Estado atual

Ramo de trabalho: `main`. O ciclo 1 foi feito no ramo `ciclo-1-fundacao-clt` (saiu de `main` em `0ed8ae4`) e juntado ao `main` em 13/11/2026; o ramo foi mantido só localmente. Remoto: `origin` = github.com/airodrigues/maonaroda (privado).

| Tarefas do plano | Situação |
|---|---|
| 1 a 9 — esqueleto, motores de cálculo, tabela legal de 2026 | concluídas |
| 10 — conteúdo, layout base, cabeçalho, rodapé, tema | concluída |
| 11 a 19 — componentes, as 4 ferramentas, faixas salariais, home, busca, SEO, portão de qualidade | concluídas |

O ciclo 1 está completo no ramo. Falta só o que depende do dono do site (abaixo).

Para saber exatamente onde parou, use `git log --oneline`: há pelo menos um commit por tarefa, com a mensagem que o plano define no último passo de cada tarefa. A primeira tarefa do plano sem commit correspondente é a próxima.

Se a pasta `.superpowers/sdd/2026-11-10-maonaroda-fundacao-clt/` existir (ela é ignorada pelo Git, então só existe nesta máquina), o arquivo `progress.md` dentro dela é o registro detalhado: uma linha por tarefa concluída e todas as decisões tomadas fora do plano (linhas com `Ruling:`).

## Comandos

```bash
npm run dev        # servidor de desenvolvimento
npm test           # testes de unidade (Vitest), rápidos
npm run check      # checagem de tipos (astro check); precisa dar 0 erros
npm run build      # build de produção em dist/
npm run test:e2e   # build com VITRINE=1 + Playwright em 375, 768 e 1280 px
```

Uma tarefa só está pronta com `npm test`, `npm run check` e `npm run test:e2e` verdes. Antes de publicar: `npm run verificar` (tudo isso mais links internos e Lighthouse).

## Arquitetura

Astro 7 (saída estática) + Svelte 5 + Tailwind 4 + TypeScript no modo `strictest`. Três camadas independentes:

1. **Dados legais** — `src/data/legal/`. Um arquivo por ano (`2026.ts`) com INSS, IRRF, salário mínimo, FGTS, incidências por verba e a fonte oficial de cada item. `index.ts` expõe `tabelaVigente()`.
2. **Motores de cálculo** — `src/lib/calc/`. Funções puras, sem DOM: recebem a entrada e uma `TabelaLegal`, devolvem o resultado com o detalhamento. Cada motor tem `validarX()` e `calcularX()`; chame `validar` antes de `calcular`. Os testes ficam ao lado (`inss.test.ts`).
3. **Interface** — `src/layouts/`, `src/components/site/` (Astro, estático), `src/components/ui/` e `src/components/ferramentas/` (Svelte, interativo), `src/pages/`.

O conteúdo de cada ferramenta é um Markdown em `src/content/ferramentas/` (esquema em `src/content.config.ts`). Home, páginas de assunto, busca, relacionadas e sitemap são gerados dessa coleção. Ferramenta com `publicada: true` precisa de `faq` (3 ou mais), `fontes` e `atualizadoEm`, senão o build falha. Os quatro assuntos ficam em `src/data/assuntos.ts`.

Adicionar uma ferramenta = um motor em `src/lib/calc/`, um componente em `src/components/ferramentas/` e o arquivo de conteúdo.

## Regras que não podem ser quebradas

- **Dinheiro é sempre `Centavos` (inteiro).** Nenhuma conta em reais com ponto flutuante. Use `arredondar`, `porcentagem` e `proporcional` de `src/lib/calc/dinheiro.ts`.
- **Nenhum valor legal de memória.** INSS, IRRF, salário mínimo e afins só entram em `src/data/legal/<ano>.ts` com URL de fonte oficial (`gov.br`) e data de conferência, e com o registro em `docs/regras-legais-<ano>.md`. `TABELA_TESTE` (`src/lib/calc/__fixtures__/`) é uma tabela fictícia fixa para testar algoritmos; não a atualize com valores reais.
- **Nada digitado é enviado pela rede.** Sem API, sem analytics com dados de formulário.
- **Português em tudo:** identificadores, nomes de arquivo, comentários e textos. Texto visível em pt-BR com acentos corretos, tom direto e coloquial.
- **Design só por tokens** (`src/styles/global.css`): amarelo `#FFD60A`, preto `#141414`, creme `#FFFBEA`; contorno preto de 2 px, cantos arredondados, sombra dura deslocada. Amarelo nunca como cor de texto sobre fundo claro. Em superfícies coloridas use a classe `.sobre-cor` (mantém texto e contorno pretos no modo escuro). Sem emojis; ícones Lucide via `src/components/site/Icone.astro`.
- **Celular primeiro.** Toda página conferida em 375, 768 e 1280 px, sem rolagem horizontal, áreas de toque de 44 px ou mais, `inputmode` nos campos numéricos.
- **Acessibilidade WCAG 2.1 AA** e Lighthouse (celular) 95 ou mais nas quatro categorias.
- **Sem anúncio entre formulário e resultado.** `SITE.anuncios` fica `false` no ciclo 1.
- **TDD:** escreva o teste, veja falhar, depois implemente. Os valores esperados dos testes de cálculo são conferidos à mão e entram como literais.
- **Commits pequenos**, pelo menos um por tarefa. Não faça push nem troque de ramo sem pedir.

## Decisões já tomadas fora do plano

- **Vitrine de componentes:** `/dev/componentes/` só é gerada quando `VITRINE=1` (`npm run test:e2e` usa; `npm run build` não).
- **INSS arredonda uma vez, no total** (igual ao cálculo pela parcela a deduzir): teto de 2026 = R$ 988,09.
- **Terço sobre o abono pecuniário é tributado** (INSS e IRRF) em 2026, seguindo a Receita; o abono em si é isento. Existe a verba `tercoAbonoPecuniario` em `incidencias`.
- **13º e férias em 2026** aceitam desconto simplificado e a redução da Lei 15.270/2025. No caso das férias, a redução é interpretação (não há texto oficial) — ver seção 5 de `docs/regras-legais-2026.md`.
- **Tema:** o script embutido no `<head>` de `Base.astro` sempre grava `data-tema` (`claro` ou `escuro`) em `<html>` e a classe `js`. O conteúdo desse script é fixo de propósito, para poder ter hash na CSP.
- **CSP:** a política estrita (hash de cada script embutido) é gerada pelo Astro numa `<meta>` por página (`security.csp` em `astro.config.mjs`). `public/_headers` só acrescenta `frame-ancestors` e não pode ser mais restritivo nos scripts. Não use `style=""` além do necessário (é liberado só em atributo).
- **Campos digitados antes do JavaScript:** `CampoMoeda`, `CampoNumero` e `CampoData` leem o valor do DOM na hidratação; não remova (o e2e depende disso em máquina carregada).
- **Botões de opção e caixa de marcar:** o `<input>` nativo fica transparente por cima da área de 44 px, não `sr-only` (o clique precisa cair nele).
- **Lighthouse:** boas práticas é conferida auditoria por auditoria, sem `is-on-https`, porque o antivírus desta máquina injeta um script por http (ver `scripts/lighthouse.mjs`).
- **Rescisão (decisões do dono do site, 13/11/2026):** saída no último dia do mês, com o mês inteiro trabalhado, é mês fechado (30/30), inclusive em fevereiro; no aviso trabalhado a pessoa trabalha no máximo 30 dias e os dias acrescidos pela Lei 12.506 são aviso indenizado (metade no acordo; nada no pedido de demissão); aviso que termina no ano seguinte paga o 13º dos dois anos. Detalhes na seção 3 de `docs/regras-legais-2026.md`.
- **Menu:** abaixo de 1024 px a navegação fica recolhida atrás do botão "Abrir menu"; sem JavaScript fica sempre aberta. O rodapé não usa `<nav>` (os testes localizam os links por `contentinfo` e `navigation`).

## Pendências que dependem do dono do site

- Criar o repositório no GitHub, conectar ao Cloudflare Pages e apontar o domínio (passo a passo em `docs/publicacao.md`).

## Ambiente

- Windows 11, projeto em unidade de rede (`Z:`). Node 22 ou mais novo.
- No Git Bash, argumentos que começam com `/` são convertidos em caminho do Windows; use `MSYS_NO_PATHCONV=1` quando passar caminhos de URL para scripts.
- O Git avisa sobre conversão LF → CRLF a cada commit; é esperado.
