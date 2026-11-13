# Mão na Roda

Calculadoras grátis para o público brasileiro: salário líquido, 13º, férias e rescisão, com as regras de 2026 e a conta explicada. Site estático (Astro + Svelte + Tailwind); tudo é calculado no navegador e nada do que a pessoa digita sai dele.

## Comandos

Requer Node 22 ou mais novo.

```bash
npm install
npm run dev              # servidor de desenvolvimento (inclui a vitrine em /dev/componentes/)
npm test                 # testes de unidade (Vitest)
npm run check            # checagem de tipos
npm run build            # build de produção em dist/
npm run test:e2e         # Playwright em 375, 768 e 1280 px
npm run verificar:links  # links internos de dist/
npm run lighthouse       # Lighthouse CI (celular) sobre dist/
npm run verificar        # tudo acima, na ordem; precisa passar antes de publicar
```

## Pastas

```
src/data/legal/          valores legais por ano, com fonte oficial de cada um
src/lib/calc/            motores de cálculo (funções puras, dinheiro em centavos) e testes
src/content/ferramentas/ um Markdown por ferramenta: textos, FAQ, fontes
src/components/ui/       componentes de formulário e resultado (Svelte)
src/components/ferramentas/ as calculadoras (Svelte)
src/components/site/     cabeçalho, rodapé, busca, cartões (Astro)
src/layouts/             Base, Ferramenta, Institucional
src/pages/               rotas do site
tests/e2e/               testes de ponta a ponta (Playwright)
docs/                    spec, plano, regras legais e guia de publicação
```

## Documentos

- `docs/regras-legais-2026.md` — de onde vem cada valor e regra.
- `docs/publicacao.md` — como publicar e como atualizar as tabelas a cada ano.
- `AGENTS.md` — guia para quem (ou qual agente) for mexer no código.
