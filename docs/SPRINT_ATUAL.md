# Sprint atual • Exploração visual

15/12/2026 · Branch local `reformulacao-ui` · Base `688c4a5`.

## Entrega para avaliação

Seis [propostas da página inicial](UI.md) em temas claro e escuro. A [galeria](mockups/index.html) reúne 36 imagens estáticas. A preferida da primeira rodada foi A. A segunda rodada explora as opções D, E e F com liberdade de criação. O trabalho se limita à documentação e aos mockups.

## Verificações

- Conferência visual e de largura em Chromium para 375, 768 e 1280 px nos dois temas. As 36 imagens abriram com as larguras previstas. Os seletores e os links para os PNGs foram conferidos.
- Na primeira rodada, site de origem com Node 26.13.0 e dependências do arquivo de bloqueio. `npm test` passou nos 139 testes. `npm run check` terminou sem erros ou avisos. `npm run test:e2e` passou em 242 casos e pulou quatro conforme o tamanho de tela.

## Próximo passo

Aguardar a escolha do usuário e a autorização para implementar. Testar a proposta escolhida após a implementação, incluindo acessibilidade, navegação e cálculos. Publicação e merge na `main` dependem de autorização explícita. Nenhum envio remoto nesta etapa.
