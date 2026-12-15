# Sprint atual • Painel de aparência

Branch local `reformulacao-ui`. As [seis propostas](mockups/index.html) continuam disponíveis. O usuário escolheu E como padrão e autorizou a implementação da [troca global entre D, E e F](UI.md#página-inicial-configurável) na página inicial.

## Verificações locais

- 139 testes unitários passaram. Checagem de tipos sem erros. Playwright com 242 aprovações e quatro testes pulados por resolução. Build de produção com 42 páginas e 1.241 links internos conferidos.
- O teste do painel cobriu autenticação, configuração ausente, origem, seleção e persistência.
- Emulação de Pages Functions com KV local e navegador visitante independente. Trocas F → D → E, prévias, conferência nas larguras 375, 768 e 1280 px e análise axe da home nos dois temas em 1280 px. E ficou ativa.

## Pendências

Aguardar autorização de publicação e merge em `main`. Configurar [vínculo KV e segredo](publicacao.md#painel-de-aparência) na Cloudflare e rodar `npm run verificar` antes da publicação. Validar login e propagação da escolha no domínio após o deploy.
