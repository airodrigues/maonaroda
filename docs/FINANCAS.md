# Finanças do dia a dia

As oito [páginas Astro](../src/pages/financas/) ligam a [coleção](../src/content/ferramentas/) aos [componentes Svelte](../src/components/financas/) e [motores](../src/lib/financas/). O [ciclo 3](superpowers/specs/2026-11-10-maonaroda-fundacao-clt-design.md) prevê tarifa informada pelo usuário e uma única fonte local de índices com edição na tela.

## Ferramentas e casos de referência

| Rota sob /financas/ | Entradas e resultado | Caso de conferência |
| --- | --- | --- |
| alcool-ou-gasolina | Preços e rendimento em km/l para cada combustível. Modo rápido com razão estimada editável. Modo detalhado com custo por km, preço de equilíbrio e economia por distância. | Etanol a R$ 4 com 8 km/l e gasolina a R$ 6 com 12 km/l empatam. Comparar antes de arredondar. |
| porcentagem | Calcular uma parte, descobrir o percentual, aplicar desconto ou aumento e medir a variação de um valor para outro. | De 80 para 100 são +25%, de 100 para 80 são −20%. Explicar a base zero. Aceitar aumentos acima de 100%. |
| juros-compostos | Capital inicial, aportes no fim de cada mês, prazo e taxa efetiva mensal ou anual. Projeção bruta, total aportado, juros, gráfico e tabela. Comparar cenários editáveis de CDI, Selic e poupança. | R$ 1.000 iniciais, aporte de R$ 100 e 1% ao mês por dois meses resultam em R$ 1.221,10. Testar taxa zero e equivalência de taxas. |
| financiamento | Valor, entrada, prazo e taxa efetiva fixa. Tabelas SAC e Price com juros, amortização e saldo. Aceitar pagamentos extras após as parcelas indicadas e comparar redução de prazo ou de prestação com o cenário original. | R$ 1.200 em 12 meses a juros zero gera 12 parcelas de R$ 100. Testar quitação antecipada, saldo final zero e reconciliação até o centavo. |
| consumo-de-energia | Vários aparelhos, quantidade, potência em W, horas e minutos por dia, dias de uso e tarifa efetiva em R$/kWh. Exibir kWh e gasto por item e total. | 1.000 W por 30 minutos em 20 dias consomem 10 kWh. Com tarifa de R$ 0,85, custo de R$ 8,50. |
| dias-uteis | Dias corridos e úteis entre datas, seleção das pontas, fins de semana e lista de feriados descontados. Permitir datas locais adicionais. | Testar datas iguais, ano bissexto, virada de ano, ponto facultativo, feriado em domingo e data repetida. Sinalizar anos sem cobertura. |
| reajuste-de-aluguel | Aluguel, mês final de referência e IPCA, IGP-M ou percentual manual. Mostrar período, fator acumulado, diferença e novo aluguel. | Com R$ 2.000 e índice de −2%, o valor corrigido é R$ 1.960. Explicitar eventuais restrições contratuais. Impedir o uso silencioso de períodos incompletos. |
| churrasco | Adultos, crianças, duração, preferências, porções e preços editáveis. Lista de compras por categoria com carnes, acompanhamentos, bebidas, carvão, gelo e custo por pessoa. | Testar grupo vazio, apenas crianças, opção sem álcool e tamanhos de embalagem. Distinguir quantidade estimada de quantidade a comprar. |

## Dados e critérios

- [Base de índices](../src/data/indices.js) com unidade, período, fonte e data de conferência por indicador. A manutenção é manual pelo [painel de índices](publicacao.md#painel-de-índices). Alterações na tela valem para a simulação. Se faltar uma referência, pedir o valor e mostrar a lacuna. Separar projeções a taxa constante da correção por dados históricos. A série 13522 do SGS informa o IPCA acumulado. O IGP-M combina 12 fatores mensais da série 28655, com arredondamento do acumulado em duas casas.
- Valores monetários em centavos. Para tarifas, preços do litro, taxas e razões, usar precisão adequada em inteiros escalados e arredondar os resultados monetários. O campo percentual de MEI aceita de 0 a 100, insuficiente para variações negativas e percentuais maiores.
- Comparações de investimento com hipóteses explícitas, sem projetar retornos líquidos ou prometer rentabilidade. Considerar o período de remuneração da poupança e a TR. No financiamento, identificar juros, prazo e custos incluídos. Tratar como simulação de parcelas, sem atribuir o resultado ao CET.
- Calendário anual com origem oficial e datas móveis revisadas. Separar feriados nacionais de pontos facultativos federais e datas locais. Usar os [utilitários de data em UTC](../src/lib/calc/datas.ts). Registrar valores legais na tabela anual e na documentação de regras.
- Parâmetros de consumo e porções são estimativas editáveis. Para custos de energia, usar a tarifa informada e evitar somar novamente itens já incluídos. A pessoa pode informar o rendimento do próprio veículo.

## Referências para validação

- [Inmetro — consumo veicular](https://www.gov.br/inmetro/pt-br/assuntos/regulamentacao/avaliacao-da-conformidade/programa-brasileiro-de-etiquetagem/tabelas-de-eficiencia-energetica/veiculos-automotivos-pbe-veicular) e [ANEEL — composição da conta](https://www.gov.br/aneel/pt-br/assuntos/tarifas/entenda-a-tarifa/custo-da-energia-que-chega-aos-consumidores).
- [Banco Central — Calculadora do Cidadão](https://www.bcb.gov.br/acessoinformacao/calculadoradocidadao), [poupança](https://www.bcb.gov.br/estatisticas/remuneradepositospoupanca) e [B3 — taxa DI](https://www.b3.com.br/pt_br/market-data-e-indices/indices/indices-de-segmentos-e-setoriais/di/). Ao comparar exemplos, igualar o momento dos aportes.
- [IBGE — IPCA](https://www.ibge.gov.br/explica/inflacao.php), [FGV IBRE — IGP-M](https://portalibre.fgv.br/indices-de-precos) e [MGI — calendário federal de 2026](https://www.gov.br/gestao/pt-br/assuntos/noticias/2025/dezembro/confira-o-calendario-oficial-de-feriados-nacionais-e-pontos-facultativos-em-2026/).

## Dados iniciais e manutenção

A coleta de 15/12/2026 usa a API de séries do Banco Central. As taxas da [base inicial](../src/data/indices.js) têm referência em 14/12/2026 para a meta Selic (SGS 432), CDI anualizado (4389) e poupança (195). Os acumulados terminam em novembro de 2026. As séries locais começam em dezembro de 2023 para o IPCA e em novembro de 2024 para o IGP-M. As referências administrativas prevalecem sobre a base no mesmo período. Os visitantes podem editar as taxas da simulação e recorrer à tabela local em caso de indisponibilidade.

As exportações usam pdf-lib e write-excel-file sob demanda no navegador. Cada linha da tabela guarda o mês e os valores em centavos. O saldo é a última coluna. Os arquivos de juros incluem os comparativos. Para o financiamento, a seleção de SAC ou Price define qual tabela será exportada. O WhatsApp recebe a lista do churrasco quando o visitante abre o link.

## Integração e aceite

A seção acompanha o layout D, E ou F pelo mesmo vínculo de Pages Functions do MEI. O catálogo usa oito [miniaturas locais](../public/visuais/financas/) e a grade CLT da página inicial continua específica de trabalho. O caso de teste de categoria vazia passou para Documentos.

Cobertura automatizada em [unidade](../src/lib/financas/financas.test.ts), [navegador](../tests/e2e/financas.spec.ts), [índices](../tests/indices.mjs), qualidade, busca e sitemap. Validar temas, larguras 375, 412, 768 e 1280 px, cálculos e exportações. O Lighthouse inclui o catálogo e as oito ferramentas.

<details>
<summary>Prompt das miniaturas • ImageGen integrado</summary>

Square transparent background, 3 by 3 sprite sheet. Nine invisible equal square cells separated by generous transparent gutters. Each object is centered in its own square third and only fills 68% of each cell. No grid lines, no platforms, no labels. Gorgeous colorful tactile soft 3D miniatures made of clay and vinyl plastic, bold silhouettes, rounded shapes like premium designer toys, gentle ambient occlusion and realistic highlights, consistent three-quarter isometric view. Financial tools website. Top row from left to right: red gasoline pump with black hose, bold purple chunky percent symbol leaning, small stacked green and yellow bars with rising green arrow and a coin. Middle row left to right: small blue house with coral roof and a yellow key, glowing yellow light bulb with little orange lightning bolt, sky blue desk calendar with a green check. Bottom row left to right: peach apartment block with a golden coin at base, round red barbecue grill with lid open steak skewers and three stubby legs, cute blue piggy bank with golden coin. No lettering, no numbers. Keep all nine objects distinct and entirely separate with transparent space on all four sides of each one.

</details>
