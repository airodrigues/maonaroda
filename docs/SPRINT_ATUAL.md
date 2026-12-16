# Sprint atual • Trabalho e CLT

Em 15/12/2026 o proprietário pediu a correção do catálogo de Trabalho e a conclusão das cinco ferramentas pendentes. Autorizou o merge e a publicação em E após aprovação da suíte. As 31 entradas da coleção estão habilitadas, sendo nove em Trabalho. Consulte [interface](UI.md) e [premissas dos cálculos](regras-legais-2026.md#8-trabalho-e-clt-complementar).

- Astro sem erros ou avisos. 205 testes unitários e 485 de navegador aprovados. Quatro casos pulados em resoluções não aplicáveis. Ambos os testes do painel passaram. Svelte com zero erros e 11 avisos em componentes anteriores.
- 69 páginas no build final e 4.077 links conferidos. Catálogo, nove ferramentas e uma faixa salarial verificados em D, F e E nas larguras 375, 412, 768 e 1280 px. Testes adicionais no tema escuro para busca, simulações, carência, aprendiz e limpeza.
- `npm run verificar` aprovado nas 38 URLs do Lighthouse. O catálogo e as cinco ferramentas novas receberam 100 em desempenho, acessibilidade e SEO.
- Para conferir a publicação, comparar o hash canônico da Cloudflare com a main, revisar o link na home e as nove ferramentas no sitemap e testar o login do Admin e os cálculos no domínio.

## Histórico • Documentos e fiscal

Em 15/12/2026 o proprietário aprovou as quatro propostas, as [sete ferramentas](DOCUMENTOS.md) e a publicação após aprovação dos testes. O site passa a oferecer 26 ferramentas. A aparência inicial continua E.

## Verificações de Documentos e fiscal

- `npm run verificar` aprovado. 437 testes de navegador passaram e quatro foram pulados pelas condições de resolução. Build de produção com 64 páginas e 3.335 links internos conferidos. Lighthouse aprovado em 33 URLs. Oito páginas da categoria com 100 em desempenho, acessibilidade e SEO.
- A primeira execução passou com 189 testes unitários. Após ampliar casos para XML, prefixos de UF e múltiplas contas, os 193 passaram. Astro sem erros, avisos ou sugestões. Svelte sem erros e com 11 avisos em componentes anteriores. Dois testes independentes do painel e índices passaram.
- No build final, mais 81 verificações de navegador passaram. Validação local D, F e E em 375, 412, 768 e 1280 px. Lotes de 1.000 números para cada gerador, chaves de NF-e e CT-e, dados sintéticos de conta e cartão, acentuação, centavos e textos protegidos no XLSX e CSV. Os testes não consultam cadastros nem enviam extratos.
- O merge `3d42182` foi publicado e conferido na Cloudflare, incluindo sitemap, sete fluxos, aparência e autenticação do painel. Manter os casos de teste atualizados quando mudarem as regras de inscrição.

## Histórico • Finanças do dia a dia

O proprietário aprovou as [oito ferramentas](FINANCAS.md), o [editor de índices](publicacao.md#painel-de-índices), o merge em `main` e a publicação após aprovação da suíte em 15/12/2026. A configuração inicial é E.

## Verificações antes de publicar

- `npm run verificar` aprovado. Astro sem erros, 153 testes de unidade e 371 de navegador aprovados. Quatro testes pulados por resolução. Build com 57 páginas e 2.565 links internos verificados.
- Lighthouse aprovado nas 25 URLs. Catálogo de Finanças e oito ferramentas com 100 em desempenho, acessibilidade e SEO.
- Testes independentes do painel e dos índices aprovados. Teste de edição do IPCA no KV local, leitura por outra sessão e restauração do valor. Verificação adicional do Svelte com zero erros e 11 avisos em componentes anteriores.
- Conferidos os layouts D, F e E nas larguras 375, 412, 768 e 1280 px. Arquivos Excel e PDF verificados para aplicação de 36 meses e financiamento de 360 parcelas.

Publicação do merge `5e6f8dd` conferida na Cloudflare, com login do painel, cinco indicadores, nove URLs no sitemap e simulações públicas verificados. A manutenção das taxas de referência é manual.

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
