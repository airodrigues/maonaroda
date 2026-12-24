# ![Mão na Roda](./.github/capa.jpg)

<p align="center">
  <a href="https://maonarodaweb.com.br/"><img src="./.github/botao.svg" alt="Calcular agora" width="168"></a>
</p>

Quanto chega à conta depois dos descontos? O Mão na Roda mostra o resultado e as etapas do cálculo de salário líquido, férias, 13º e rescisão. Os cálculos rodam no navegador.

**Astro · Svelte · TypeScript · Tailwind CSS**

## Como conferir um cálculo

Para acompanhar o exemplo do salário líquido, comece pelas [tabelas anuais e suas fontes](src/data/legal/). Depois, veja como a [função de cálculo](src/lib/calc/salario-liquido.ts) aplica os descontos e compare os resultados com os [casos de teste](src/lib/calc/salario-liquido.test.ts).

As regras documentadas para 2026 estão no [guia de referências](docs/regras-legais-2026.md).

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

---

[Mais projetos de Alexandre Iglesias Rodrigues](https://github.com/airodrigues)
