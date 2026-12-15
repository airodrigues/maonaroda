# Finanças do dia a dia • Levantamento

Base analisada em 15/12/2026, commit `f13964e`. As oito entradas da [coleção](../src/content/ferramentas/) têm `publicada: false`. Faltam rotas, interfaces, motores e testes. O [ciclo 3](superpowers/specs/2026-11-10-maonaroda-fundacao-clt-design.md) prevê tarifa informada pelo usuário e uma única fonte local de índices com edição na tela.

## Escopo proposto e casos para os testes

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

- Proposta de arquivo `src/data/indices.ts` com unidade, período, fonte e data de conferência por indicador. Atualização manual versionada inicialmente. Alterações na tela valem para a simulação. Se faltar uma referência, pedir o valor e mostrar a lacuna. Separar projeções a taxa constante da correção por dados históricos. Usar acumulado publicado ou encadear fatores mensais de 12 meses completos.
- Valores monetários em centavos. Para tarifas, preços do litro, taxas e razões, usar precisão adequada em inteiros escalados e arredondar os resultados monetários. O campo percentual de MEI aceita de 0 a 100, insuficiente para variações negativas e percentuais maiores.
- Comparações de investimento com hipóteses explícitas, sem projetar retornos líquidos ou prometer rentabilidade. Considerar o período de remuneração da poupança e a TR. No financiamento, identificar juros, prazo e custos incluídos. Tratar como simulação de parcelas, sem atribuir o resultado ao CET.
- Calendário anual com origem oficial e datas móveis revisadas. Separar feriados nacionais de pontos facultativos federais e datas locais. Usar os [utilitários de data em UTC](../src/lib/calc/datas.ts). Registrar valores legais na tabela anual e na documentação de regras.
- Parâmetros de consumo e porções são estimativas editáveis. Para custos de energia, usar a tarifa informada e evitar somar novamente itens já incluídos. A pessoa pode informar o rendimento do próprio veículo.

## Referências para validação

- [Inmetro — consumo veicular](https://www.gov.br/inmetro/pt-br/assuntos/regulamentacao/avaliacao-da-conformidade/programa-brasileiro-de-etiquetagem/tabelas-de-eficiencia-energetica/veiculos-automotivos-pbe-veicular) e [ANEEL — composição da conta](https://www.gov.br/aneel/pt-br/assuntos/tarifas/entenda-a-tarifa/custo-da-energia-que-chega-aos-consumidores).
- [Banco Central — Calculadora do Cidadão](https://www.bcb.gov.br/acessoinformacao/calculadoradocidadao), [poupança](https://www.bcb.gov.br/estatisticas/remuneradepositospoupanca) e [B3 — taxa DI](https://www.b3.com.br/pt_br/market-data-e-indices/indices/indices-de-segmentos-e-setoriais/di/). Ao comparar exemplos, igualar o momento dos aportes.
- [IBGE — IPCA](https://www.ibge.gov.br/explica/inflacao.php), [FGV IBRE — IGP-M](https://portalibre.fgv.br/indices-de-precos) e [MGI — calendário federal de 2026](https://www.gov.br/gestao/pt-br/assuntos/noticias/2025/dezembro/confira-o-calendario-oficial-de-feriados-nacionais-e-pontos-facultativos-em-2026/).

## Integração e aceite

1. Reutilizar componentes e cálculos comuns do [MEI](MEI.md). Estender a seleção D/E/F no cabeçalho, layouts e Pages Functions. Criar oito miniaturas 3D otimizadas. Ajustar a grade para oito itens, pois a do MEI expande o sétimo cartão. Manter E como padrão e tema individual.
2. Escrever testes antes de implementar cada motor. Criar componentes Svelte, rotas Astro e completar os Markdown com explicação, ao menos três perguntas, fontes e data. Reaproveitar busca, rodapé, relacionadas, imagens sociais e sitemap.
3. Mover o teste de assunto vazio de Finanças para Documentos enquanto estiver vazio. Validar os oito links, a busca, o sitemap, os temas, a privacidade e as larguras 375, 768 e 1280 px. Conferir também 412 px pelo histórico de deslocamento das fontes.
4. Incluir as nove páginas no Lighthouse. Rodar `npm run verificar` e `node --test tests/painel.mjs`. Validar a troca D/F/E localmente. A implementação e a publicação são etapas posteriores ao levantamento.
