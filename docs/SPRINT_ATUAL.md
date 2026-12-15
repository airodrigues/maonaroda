# Sprint atual • MEI e negócios

Levantamento concluído em 15/12/2026 na base publicada `e009668`. O [plano das sete ferramentas](MEI.md) registra escopo proposto, referências e critérios de aceite. A análise foi documental e de código. Implementação, testes e publicação das ferramentas estão pendentes.

O próximo passo sugerido é iniciar preço de venda e link de WhatsApp. Confirmar a abrangência das retenções antes de implementar a parte fiscal.

## Histórico • Painel de aparência


Branch local `reformulacao-ui`. As [seis propostas](mockups/index.html) continuam disponíveis. O usuário escolheu E como padrão e autorizou a implementação da [troca global entre D, E e F](UI.md#página-inicial-configurável) na página inicial.

## Verificações locais

- 139 testes unitários passaram. Checagem de tipos sem erros. Playwright com 242 aprovações e quatro testes pulados por resolução. Build de produção com 42 páginas e 1.241 links internos conferidos.
- O teste do painel cobriu autenticação, configuração ausente, origem, seleção e persistência.
- Emulação de Pages Functions com KV local e navegador visitante independente. Trocas F → D → E, prévias, conferência nas larguras 375, 768 e 1280 px e análise axe da home nos dois temas em 1280 px. E ficou ativa.

## Publicação de 15/12/2026

Merge em `main` e publicação autorizados pelo proprietário. Cloudflare Pages com vínculo de produção `VISUAL` e segredo `SENHA_ADMIN` configurados. A chave `inicio` foi gravada e relida com o valor `e`.

`npm run verificar` passou nas oito URLs do Lighthouse, com desempenho de 99 a 100, acessibilidade de 98 a 100 e SEO 100. O teste do painel também passou.

Para conferir uma implantação, compare o commit de produção da Cloudflare com a `main` no GitHub, confira o visual em https://maonarodaweb.com.br/ e valide o login, a escolha ativa e as prévias em `/admin/`.
