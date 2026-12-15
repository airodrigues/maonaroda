# Sprint atual • Finanças do dia a dia

Em 15/12/2026 foi concluído o [levantamento das oito ferramentas](FINANCAS.md). A etapa cobriu a leitura do código, os requisitos, as fontes e os critérios de aceite. Implementação, testes e publicação estão pendentes.

Após confirmar o escopo dos índices e das simulações financeiras, começar por porcentagem, combustíveis, energia e churrasco.

## Histórico • MEI e negócios


Em 15/12/2026 o usuário aprovou a implementação das [sete ferramentas](MEI.md) e autorizou merge e publicação após aprovação dos testes. A opção E é o padrão. A seleção compartilhada D, E ou F também alcança a seção MEI.

## Verificações antes de publicar

- `npm run verificar` passou. Checagem sem erros, 145 testes unitários aprovados, 302 testes de navegador aprovados e quatro pulados pelas condições de resolução. Build de produção com 49 páginas e 1.805 links conferidos. O teste independente do painel passou.
- Lighthouse em 16 URLs. As oito de MEI atingiram 100 em desempenho, acessibilidade e SEO. Os ajustes de desempenho estão no [histórico de correções](ERROS_E_CORRECOES.md).
- Conferência local em D, F e E, 375, 768 e 1280 px. Validação de CRC, decodificação do PNG, impressão do Pix, recibos com e sem assinatura, link de conversa e cálculos. Sem transações financeiras ou envio de mensagens.
- Após cada implantação, validar as sete rotas no domínio, a busca, o visual ativo e a proteção do painel. A leitura por um aplicativo bancário com chave cadastrada depende de validação externa.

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
