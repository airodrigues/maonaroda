# MEI e negócios • Levantamento de 15/12/2026

Base analisada em `e009668`. As sete entradas da [coleção](../src/content/ferramentas/) têm metadados e `publicada: false`. Faltam rotas, componentes interativos, lógica e testes. A proposta abaixo detalha o ciclo 5 da [especificação](superpowers/specs/2026-11-10-maonaroda-fundacao-clt-design.md).

## Entregas propostas

| Rota sob /mei/ | Entradas e resultado | Verificação antes de liberar |
| --- | --- | --- |
| precificacao | Custo unitário, despesas fixas rateadas por unidade, taxas percentuais da venda e margem desejada. Mostrar preço mínimo, preço sugerido, lucro e margem efetiva. | Diferenciar margem sobre venda de acréscimo sobre custo. Exemplo de custo de R$ 70, taxas de 10% e margem de 20% resulta em venda de R$ 100 e lucro de R$ 20. Bloquear divisor zero ou negativo. |
| link-whatsapp | País, DDD, número e mensagem opcional. Gerar e copiar link. Abrir conversa só por ação explícita. | Verificar prefixo internacional duplicado, acentos, símbolos, quebras de linha e número inválido. [WhatsApp](https://faq.whatsapp.com/5913398998672934/?locale=pt_BR) |
| qr-code-pix | Tipo de chave, chave, nome e cidade do recebedor, valor e descrição opcionais. Gerar QR estático, Copia e Cola, PNG e impressão. | Validar formato, tamanhos e CRC. Decodificar a imagem e comparar com a sequência copiada. Conferir leitura em aplicativo bancário sem realizar pagamento. A confirmação de recebimento fica no banco. [Banco Central](https://www.bcb.gov.br/content/estabilidadefinanceira/pix/Regulamento_Pix/II_ManualdePadroesparaIniciacaodoPix.pdf) |
| recibo | Quem pagou, quem recebeu, valor, motivo, data e local. Gerar PDF com espaço para assinar ou assinatura desenhada com toque ou mouse. | Testar acentos, texto longo, limpeza da assinatura e impressão. Identificar o documento como recibo. [Código Civil, art. 320](https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm#art320) |
| limite-mei | Tipo de MEI, data de abertura e receita bruta mensal do ano. Mostrar acumulado, limite aplicável, saldo ou excesso e orientação com fonte. | Cobrir MEI comum e caminhoneiro, ano de abertura, virada de ano e fronteiras de excesso. Separar saldo anual de média mensal. [Receita Federal](https://www8.receita.fazenda.gov.br/SimplesNacional/Arquivos/manual/PerguntaoMEI.pdf) |
| custo-de-funcionario | Empregador MEI, salário, piso aplicável e benefícios. Mostrar desembolso mensal, custo anual e média mensal, com encargos, 13º e adicional de férias. | Separar custo patronal de descontos do empregado. Conferir incidências por verba e evitar contar o mês de férias duas vezes. Para outros empregadores, definir regimes e regras próprios. [eSocial](https://www.gov.br/esocial/pt-br/microempreendedor-individual/perguntas-frequentes/) |
| retencao-de-impostos | Simulador de serviços com valor bruto e seleção de IRRF, PIS, Cofins, CSLL, INSS e ISS. Informar base e alíquota de cada retenção aplicável. Exibir parcelas, soma e líquido. | Testar sem retenção, bases distintas, arredondamento e totais inconsistentes. A determinação automática de incidência exige escopo por regime, serviço, tomador, município e vigência. [Portal Nacional da NFS-e](https://www.gov.br/nfse/pt-br/perguntas-frequentes/teste-do-perguntas) |

## Integração e aceite

- Criar testes de unidade antes dos motores. Reutilizar centavos, campos e validações existentes. Conferir regras legais na data da implementação e registrar fontes e vigência na tabela anual e na documentação legal.
- Carregar as bibliotecas de QR e PDF localmente apenas nas rotas correspondentes. Manter dados, chaves e assinatura em memória. Evitar parâmetros de compartilhamento, armazenamento persistente e pré-carregamento de links externos com dados do usuário.
- Adaptar [Ferramenta.astro](../src/layouts/Ferramenta.astro) para instruções e avisos próprios dos geradores e dos cálculos empresariais. Completar cada Markdown com explicação, três perguntas ou mais, fontes e data de atualização.
- Ativar cada entrada junto com sua rota. Verificar cartões, busca, rodapé, relacionadas, imagens sociais e sitemap. A grade principal filtra trabalho explicitamente. Proposta de acesso por menu e busca nos três layouts, preservando a grade CLT.
- Atualizar os testes de home, SEO e qualidade que usam MEI como seção vazia. Manter o caso vazio em uma categoria ainda em preparação. Validar os dois temas em 375, 768 e 1280 px, privacidade, acessibilidade e downloads. Rodar o conjunto de verificações do projeto antes da publicação.

## Decisão de escopo

Recomenda-se começar com custo para empregador MEI e retenções informadas pelo usuário. Para automatizar a identificação dos tributos, delimitar os primeiros serviços, regimes, municípios e tipos de contratante a cobrir antes de codificar as regras.
