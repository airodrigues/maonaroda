# MEI e negócios • Ferramentas de 2026

As sete entradas da [coleção](../src/content/ferramentas/) possuem páginas em [src/pages/mei](../src/pages/mei) e [componentes Svelte](../src/components/mei). Esta entrega implementa o ciclo 5 da [especificação](superpowers/specs/2026-11-10-maonaroda-fundacao-clt-design.md).

## Ferramentas e critérios de aceite

| Rota sob /mei/ | Entradas e resultado | Verificação antes de liberar |
| --- | --- | --- |
| precificacao | Custo unitário, despesas fixas rateadas por unidade, taxas percentuais da venda e margem desejada. Mostrar preço mínimo, preço sugerido, lucro e margem efetiva. | Diferenciar margem sobre venda de acréscimo sobre custo. Exemplo de custo de R$ 70, taxas de 10% e margem de 20% resulta em venda de R$ 100 e lucro de R$ 20. Bloquear divisor zero ou negativo. |
| link-whatsapp | País, DDD, número e mensagem opcional. Gerar e copiar link. Abrir conversa só por ação explícita. | Verificar prefixo internacional duplicado, acentos, símbolos, quebras de linha e número inválido. [WhatsApp](https://faq.whatsapp.com/5913398998672934/?locale=pt_BR) |
| qr-code-pix | Tipo de chave, chave, nome e cidade do recebedor, valor e descrição opcionais. Gerar QR estático, Copia e Cola, PNG e impressão. | Validar formato, tamanhos e CRC. Decodificar a imagem e comparar com a sequência copiada. Conferir leitura em aplicativo bancário sem realizar pagamento. A confirmação de recebimento fica no banco. [Banco Central](https://www.bcb.gov.br/content/estabilidadefinanceira/pix/Regulamento_Pix/II_ManualdePadroesparaIniciacaodoPix.pdf) |
| recibo | Quem pagou, quem recebeu, valor, motivo, data e local. Gerar PDF com espaço para assinar ou assinatura desenhada com toque ou mouse. | Testar acentos, texto longo, limpeza da assinatura e impressão. Identificar o documento como recibo. [Código Civil, art. 320](https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm#art320) |
| limite-mei | Tipo de MEI, data de abertura e receita bruta mensal do ano. Mostrar acumulado, limite aplicável, saldo ou excesso e orientação com fonte. | Cobrir MEI comum e caminhoneiro, ano de abertura, virada de ano e fronteiras de excesso. Separar saldo anual de média mensal. [Receita Federal](https://www8.receita.fazenda.gov.br/SimplesNacional/Arquivos/manual/PerguntaoMEI.pdf) |
| custo-de-funcionario | Empregador MEI, salário, piso aplicável e benefícios. Mostrar desembolso mensal, custo anual e média mensal, com encargos, 13º e adicional de férias. | Separar custo patronal de descontos do empregado. Conferir incidências por verba e evitar contar o mês de férias duas vezes. Para outros empregadores, definir regimes e regras próprios. [eSocial](https://www.gov.br/esocial/pt-br/microempreendedor-individual/perguntas-frequentes/) |
| retencao-de-impostos | Simulador de serviços com valor bruto e seleção de IRRF, PIS, Cofins, CSLL, INSS e ISS. Informar base e alíquota de cada retenção aplicável. Exibir parcelas, soma e líquido. | Testar sem retenção, bases distintas, arredondamento e totais inconsistentes. A determinação automática de incidência exige escopo por regime, serviço, tomador, município e vigência. [Portal Nacional da NFS-e](https://www.gov.br/nfse/pt-br/perguntas-frequentes/teste-do-perguntas) |

## Integração

- Os [cálculos](../src/lib/calc/mei.ts) usam centavos e a [tabela anual](../src/data/legal/2026.ts). Conferir os imports de 2026 ao atualizar o exercício e consultar as [regras](regras-legais-2026.md). Escopo aprovado para custo do empregador MEI e retenções manuais.
- O [Pix](../src/lib/calc/pix.ts) usa BR Code estático e CRC-16. O componente gera a imagem com qrcode. O [recibo](../src/lib/recibo.ts) usa Canvas e pdf-lib, carregado ao baixar. Dados e assinatura ficam em memória. O link do WhatsApp é aberto por ação explícita.
- A busca, as relacionadas, o rodapé e o sitemap leem a coleção. A tela inicial mantém os quatro atalhos CLT. O menu dá acesso a MEI. A função de Pages em `functions/mei/` reaproveita o visual global da página inicial. As miniaturas ficam em [public/visuais/mei](../public/visuais/mei).
- Testes de unidade em [mei.test.ts](../src/lib/calc/mei.test.ts), de fluxo em [mei.spec.ts](../tests/e2e/mei.spec.ts) e de acessibilidade em [qualidade.spec.ts](../tests/e2e/qualidade.spec.ts). A seção e as sete páginas entram no Lighthouse.

<details>
<summary>Prompt das miniaturas • ImageGen integrado</summary>

Square, transparent background, 3 by 3 sprite sheet, nine equal invisible square cells. Center each miniature inside its own cell, leave wide transparent gutters and margin on every side. No borders, no text, no numbers. High-end tactile 3D clay miniature icons with thick rounded shapes, delightful designer vinyl plastic objects, soft studio lighting, bold colors and highlights, Brazilian small business website. Each isolated toy is 72% of its cell, front three-quarter view. Top row left to right: orange price tag with yellow coin, purple speedometer gauge with green and orange arc, smiling stylized blue person bust with tiny gold coin. Middle row left to right: mint turquoise Pix diamond emblem with miniature QR pattern card behind, white curled receipt sheet with purple pen, bright green chat bubble with white phone handset. Bottom row left to right: deep blue calculator with pink percent badge, lilac storefront with coral awning, tiny yellow star. Transparent background.

</details>
