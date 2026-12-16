# Regras legais de 2026

Este documento registra de onde veio cada valor de `src/data/legal/2026.ts` e cada regra dos motores de cálculo em `src/lib/calc/`. Todas as fontes foram consultadas em **10/11/2026**.

Quando um valor mudar (normalmente em janeiro), atualize a tabela, a data `conferidoEm`, este documento e os casos de referência em `src/data/legal/2026.test.ts` (ou crie o arquivo do novo ano).

## 1. Valores

### Salário mínimo

| Valor | Norma | Fonte |
|---|---|---|
| R$ 1.621,00 a partir de 01/01/2026 | Decreto nº 12.797, de 23/12/2025, art. 1º | [planalto.gov.br](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/d12797.htm) |

### INSS do empregado

Portaria Interministerial MPS/MF nº 13, de 09/01/2026, válida desde a competência janeiro de 2026. Fonte: [INSS — Tabela de contribuição mensal](https://www.gov.br/inss/pt-br/direitos-e-deveres/inscricao-e-contribuicao/tabela-de-contribuicao-mensal) (página atualizada em 13/01/2026).

| Salário de contribuição | Alíquota |
|---|---|
| até R$ 1.621,00 | 7,5% |
| de R$ 1.621,01 a R$ 2.902,84 | 9% |
| de R$ 2.902,85 a R$ 4.354,27 | 12% |
| de R$ 4.354,28 a R$ 8.475,55 (teto) | 14% |

A alíquota de cada faixa incide só sobre a parte do salário que cai dentro dela.

### Imposto de renda na fonte (IRRF)

Fonte: [Receita Federal — Tributação de 2026](https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026) (página atualizada em 27/04/2026). Tabela mensal com base na Lei nº 15.191, de 11/08/2025.

| Base de cálculo mensal | Alíquota | Parcela a deduzir |
|---|---|---|
| até R$ 2.428,80 | isento | — |
| de R$ 2.428,81 a R$ 2.826,65 | 7,5% | R$ 182,16 |
| de R$ 2.826,66 a R$ 3.751,05 | 15% | R$ 394,16 |
| de R$ 3.751,06 a R$ 4.664,68 | 22,5% | R$ 675,49 |
| acima de R$ 4.664,68 | 27,5% | R$ 908,73 |

- Dedução mensal por dependente: **R$ 189,59**.
- Desconto simplificado mensal: **R$ 607,20** (25% de R$ 2.428,80). Substitui as deduções legais quando é maior que elas.

### Redução do imposto mensal

Lei nº 9.250/1995, art. 3º-A, incluído pela [Lei nº 15.270, de 26/11/2025](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15270.htm); mesma tabela na página da Receita.

| Rendimentos tributáveis do mês | Redução do imposto |
|---|---|
| até R$ 5.000,00 | até R$ 312,89, de modo que o imposto seja zero |
| de R$ 5.000,01 a R$ 7.350,00 | R$ 978,62 − (0,133145 × rendimentos tributáveis) |
| a partir de R$ 7.350,00 | não há redução |

- A fórmula usa o **rendimento tributável bruto**, não a base de cálculo depois das deduções (confirmado nos exemplos da Receita e do Ministério da Gestão, seção 4).
- A redução é limitada ao imposto apurado pela tabela (§ 1º).
- A redução também vale para o imposto do 13º salário (§ 3º).

Um FAQ antigo do Ministério da Fazenda fala em limite de R$ 7.000,00. Ele descreve o projeto de lei; o texto sancionado e a tabela da Receita usam R$ 7.350,00, que é o valor adotado.

### FGTS

| Regra | Valor | Norma |
|---|---|---|
| Depósito mensal | 8% da remuneração | Lei nº 8.036/1990, art. 15 |
| Multa na demissão sem justa causa | 40% dos depósitos | Lei nº 8.036/1990, art. 18, § 1º |
| Multa na demissão por acordo | 20% (metade) | CLT, art. 484-A, I, b |
| Saque na demissão por acordo | até 80% dos depósitos | CLT, art. 484-A, § 1º |

Fontes: [Lei 8.036](https://www.planalto.gov.br/ccivil_03/leis/l8036consol.htm) e [Lei 13.467/2017](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2017/lei/l13467.htm).

## 2. Regras por verba

### 13º salário e férias (`regrasVerba`)

| Verba | Desconto simplificado | Redução do imposto | Base |
|---|---|---|---|
| 13º salário | sim | sim | Simplificado: eSocial, [pergunta 14.2](https://www.gov.br/esocial/pt-br/empresas/perguntas-frequentes/perguntas-frequentes-producao-empresas-e-ambiente-de-testes) ("no caso de pagamento de remuneração de férias, ou de 13º salário", a alternativa se aplica separadamente). Redução: Lei 9.250, art. 3º-A, § 3º. |
| Férias | sim | sim (interpretação — ver seção 5) | Simplificado: eSocial, pergunta 14.2. |

O 13º e as férias são tributados em separado do salário do mês. Só entram como dedução os valores ligados à própria verba (INSS dela e dependentes).

### 13º salário: cálculo e prazos

Conferido em 12/11/2026.

- **1/12 por mês de serviço; fração de 15 dias ou mais conta como mês inteiro** — [Lei nº 4.090, de 13/07/1962](https://www.planalto.gov.br/ccivil_03/leis/l4090.htm), art. 1º, §§ 1º e 2º.
- **Pagamento até 20 de dezembro** — [Lei nº 4.749, de 12/08/1965](https://www.planalto.gov.br/ccivil_03/leis/l4749.htm), art. 1º.
- **Adiantamento (1ª parcela) entre fevereiro e novembro**, de metade do salário do mês anterior; ou junto com as férias, se o empregado pedir em janeiro — Lei 4.749, art. 2º, *caput* e § 2º. O prazo prático da 1ª parcela é, portanto, 30 de novembro.
- A 1ª parcela não tem desconto; INSS e IRRF incidem sobre o valor total e saem da 2ª parcela (o motor `decimo-terceiro.ts` segue isso).

### Férias: terço, venda, fracionamento e prazo

Conferido em 12/11/2026 na [CLT (Decreto-Lei nº 5.452/1943)](https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm) e na [Constituição](https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm).

- **1/3 a mais:** "gozo de férias anuais remuneradas com, pelo menos, um terço a mais do que o salário normal" — Constituição, art. 7º, XVII.
- **Fracionamento:** com concordância do empregado, até três períodos; um com pelo menos 14 dias corridos e os demais com pelo menos 5 dias corridos cada — CLT, art. 134, § 1º (redação da Lei 13.467/2017). Por isso o motor aceita de 5 a 30 dias.
- **Venda (abono pecuniário):** o empregado pode converter 1/3 do período em dinheiro, "no valor da remuneração que lhe seria devida nos dias correspondentes" — CLT, art. 143. Com 30 dias de direito, são até 10 dias.
- **Prazo de pagamento:** férias e abono "até 2 (dois) dias antes do início do respectivo período" — CLT, art. 145.

### Incidência de INSS e IRRF (`incidencias`)

| Verba | INSS | IRRF | Base |
|---|---|---|---|
| Saldo de salário | sim | sim | Remuneração comum. |
| 13º salário (inclusive na rescisão) | sim, em separado | sim, exclusivo na fonte | Lei 8.212, art. 28, § 7º. O 13º proporcional ao aviso indenizado também paga INSS (STJ, Tema 1170). |
| Férias gozadas + 1/3 | sim | sim | 1/3: STF, Tema 985 (INSS); STJ, Tema 881 (IR). |
| Aviso prévio indenizado | não | não | INSS: STJ, Tema 478 ([PGFN](https://www.gov.br/pgfn/pt-br/cidadania-tributaria/por-assunto/tributacao-sobre-a-folhas-de-salarios-e-outras/contribuicoes-previdenciarias-1/patronal-ou-dos-empregadores)). IR: Lei 7.713, art. 6º, V. |
| Férias indenizadas + 1/3 (vencidas e proporcionais, na rescisão) | não | não | INSS: Lei 8.212, art. 28, § 9º, d. IR: atos da Receita/PGFN sobre férias não gozadas convertidas em dinheiro na rescisão. |
| Abono pecuniário (venda de férias) | não | não | INSS: Lei 8.212, art. 28, § 9º, e, 6. IR: [Receita — Rendimentos do trabalho](https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/preenchimento/manual-mir/rendimentos/rendimentos-do-trabalho). |
| 1/3 sobre o abono pecuniário | sim | sim | IR: Solução de Consulta Cosit nº 209/2021. INSS: a contribuição incide sobre o terço inteiro mesmo quando parte das férias vira abono (Solução de Consulta Interna Cosit, 2015). Ambas em [normas.receita.fazenda.gov.br](https://normas.receita.fazenda.gov.br/sijut2consulta/consulta.action?termoBusca=abono+pecuniario). |

**Mudança em relação ao plano:** o plano tratava o abono e o seu terço como isentos. Pela posição da Receita, só o abono é isento; o terço constitucional é tributado por inteiro. Foi criada a verba `tercoAbonoPecuniario` em `tipos.ts` e o motor de férias passou a consultá-la.

## 3. Rescisão

A tabela de motivos do motor (`REGRAS` em `rescisao.ts`) foi conferida e **está correta**; nada mudou.

| Motivo | Aviso indenizado | 13º prop. | Férias prop. + 1/3 | Multa FGTS | Saque FGTS | Seguro-desemprego |
|---|---|---|---|---|---|---|
| Sem justa causa | 100% | sim | sim | 40% | 100% + multa | sim |
| Pedido de demissão | não (desconto de 1 salário se o aviso não for cumprido) | sim | sim | 0 | 0 | não |
| Acordo | 50% | sim | sim | 20% | 80% + multa | não |
| Justa causa | não | não | não | 0 | 0 | não |
| Fim de experiência | não | sim | sim | 0 | 100% | não |

- **Aviso prévio proporcional:** 30 dias + 3 dias por ano de serviço, até 90 dias — [Lei nº 12.506/2011](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12506.htm), art. 1º.
- **Aviso não cumprido por quem pede demissão:** o empregador pode descontar os salários do período — CLT, art. 487, § 2º.
- **Acordo:** metade do aviso indenizado e da multa do FGTS, demais verbas inteiras, saque de até 80%, sem seguro-desemprego — CLT, art. 484-A.
- **Justa causa:** sem 13º proporcional (Lei nº 4.090/1962, art. 3º) e sem férias proporcionais (CLT, art. 146, parágrafo único; Súmula 171 do TST). Saldo de salário e férias vencidas continuam devidos.
- **Saque do FGTS:** sem justa causa (Lei 8.036, art. 20, I), acordo (I-A) e fim normal de contrato a termo (IX). Pedido de demissão e justa causa não liberam o saque.
- **Seguro-desemprego:** só para quem é dispensado sem justa causa — [Lei nº 7.998/1990](https://www.planalto.gov.br/ccivil_03/leis/l7998.htm), art. 3º.
- **Prazo de pagamento:** até 10 dias depois do fim do contrato — CLT, art. 477, § 6º.

**Decisões do dono do site (13/11/2026)**, com base na CLT, na Lei 12.506/2011, na Nota Técnica nº 184/2012 do MTE e na jurisprudência do TST:

- **Saldo de salário com o mês inteiro trabalhado:** saída no último dia do mês, tendo trabalhado desde o dia 1, é mês fechado (30/30), inclusive em fevereiro (dia 28, ou 29 em ano bissexto), pelo mesmo princípio de quem sai no dia 31. Saída antes do último dia, ou admissão no próprio mês, conta os dias trabalhados ÷ 30.
- **Aviso prévio trabalhado com mais de 30 dias:** o empregado trabalha no máximo 30 dias; os dias acrescidos pela Lei 12.506/2011 (3 por ano completo) são pagos como aviso prévio indenizado e projetam o contrato para o 13º e as férias proporcionais. Vale na dispensa sem justa causa e no acordo (no acordo, pela metade, como todo aviso indenizado — CLT, art. 484-A). No pedido de demissão o aviso do empregado é de 30 dias e não há dias acrescidos.
- **Aviso indenizado que termina no ano seguinte:** o 13º do ano da saída conta até dezembro e o do ano novo conta até o fim projetado (Lei 4.090, art. 1º; CLT, art. 487, § 1º). Os descontos do 13º são calculados sobre a soma dos dois.

## 4. Casos de referência

Os valores abaixo entram como literais em `src/data/legal/2026.test.ts`.

### Arredondamento

- **INSS:** a soma exata das faixas é arredondada uma vez só, no total. É o mesmo resultado do cálculo pela parcela a deduzir (`salário × alíquota da faixa − parcela`), que é como as folhas de pagamento calculam. Arredondar faixa por faixa dá 1 centavo a mais em alguns salários (no teto: R$ 988,10 em vez de R$ 988,09). **O motor foi ajustado** para arredondar no total; no detalhamento, cada faixa mostra a diferença entre os acumulados arredondados, para a soma das linhas bater.
- **IRRF:** `base × alíquota` é arredondado para centavos e depois se subtrai a parcela a deduzir; a redução é arredondada para centavos. É exatamente o que os exemplos oficiais fazem.
- Todo arredondamento é para o centavo mais próximo, metade para cima.

Parcelas a deduzir do INSS usadas na conferência (derivadas da tabela, sem arredondar): 9% → 24,3150; 12% → 111,4002; 14% → 198,4856.

### Salário líquido, sem dependentes

| Bruto | INSS | Base do IRRF | Imposto pela tabela | Redução | IRRF | Líquido |
|---|---|---|---|---|---|---|
| 1.621,00 | 1.621,00 × 7,5% = 121,575 → **121,58** | 1.621,00 − 607,20 (simplificado) = 1.013,80 | isento | — | **0,00** | **1.499,42** |
| 3.000,00 | 3.000 × 12% − 111,4002 = **248,60** | 3.000 − 607,20 = 2.392,80 | isento | — | **0,00** | **2.751,40** |
| 5.000,00 | 5.000 × 14% − 198,4856 = **501,51** | 5.000 − 607,20 = 4.392,80 | 4.392,80 × 22,5% − 675,49 = 312,89 | 312,89 | **0,00** | **4.498,49** |
| 5.000,01 | 700,0014 − 198,4856 = **501,52** | 4.392,81 | 988,38 − 675,49 = 312,89 | 978,62 − 665,73 = 312,89 | **0,00** | **4.498,49** |
| 6.000,00 | 840 − 198,4856 = **641,51** | 6.000 − 641,51 (legal) = 5.358,49 | 1.473,58 − 908,73 = 564,85 | 978,62 − 798,87 = 179,75 | **385,10** | **4.973,39** |
| 7.350,00 | 1.029 − 198,4856 = **830,51** | 6.519,49 | 1.792,86 − 908,73 = 884,13 | 0 | **884,13** | **5.635,36** |
| 7.350,01 | 1.029,0014 − 198,4856 = **830,52** | 6.519,49 | 884,13 | 0 | **884,13** | **5.635,36** |
| 8.475,55 (teto) | 1.186,577 − 198,4856 = **988,09** | 7.487,46 | 2.059,05 − 908,73 = 1.150,32 | 0 | **1.150,32** | **6.337,14** |
| 10.000,00 | teto: **988,09** | 9.011,91 | 2.478,28 − 908,73 = 1.569,55 | 0 | **1.569,55** | **7.442,36** |

Até R$ 5.000,01 o desconto simplificado (607,20) é maior que o INSS, então vale o simplificado; a partir de R$ 6.000,00 o INSS é maior e valem as deduções legais.

### Exemplos oficiais reproduzidos

Estes exemplos foram publicados pelo governo e o motor chega aos mesmos centavos (com a mesma dedução de previdência de cada exemplo):

| Origem | Rendimento | Previdência | Imposto pela tabela | Redução | Imposto final |
|---|---|---|---|---|---|
| Receita Federal | 4.500,00 | — | 200,39 | 200,39 | 0,00 |
| Receita Federal | 6.000,00 | — | 574,29 | 179,75 | 394,54 |
| MGI, exemplo 1 | 4.000,00 | 373,41 | 114,76 | 114,76 | 0,00 |
| MGI, exemplo 2 | 5.000,00 | 509,60 | 312,89 | 312,89 | 0,00 |
| MGI, exemplo 3 | 5.000,01 | 509,60 | 312,89 | 312,89 | 0,00 |
| MGI, exemplo 4 | 5.250,00 | 544,60 | 369,14 | 279,61 | 89,53 |
| MGI, exemplo 5 | 7.350,00 | 838,60 | 881,91 | 0,00 | 881,91 |
| MGI, exemplo 6 | 7.350,01 | 838,60 | 881,91 | — | 881,91 |

Fontes: [Receita Federal orienta fontes pagadoras](https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2025/dezembro/receita-federal-orienta-fontes-pagadoras-e-contribuintes-a-calcular-a-reducao-do-imposto-de-renda-a-partir-de-1o-de-janeiro-de-2026) e [Comunica nº 566295 do Ministério da Gestão (Sipec), de 16/12/2025](https://www.gov.br/servidor/pt-br/canais_atendimento/central-sipec/comunicas-1/dezembro/comunicado-566295-adequacao-sistemica-lei-15-270-de-26-de-novembro-de-2025.pdf).

O simulador de alíquota efetiva da Receita não foi usado: ele não pôde ser operado nesta conferência. Os exemplos acima cobrem as mesmas viradas de faixa.

## 5. Pontos de interpretação

Estes pontos não têm resposta expressa nas fontes consultadas. Devem aparecer na página "Como calculamos" e ser revistos quando houver orientação oficial.

1. **Redução do imposto nas férias.** A lei fala em "rendimentos tributáveis sujeitos à incidência mensal" e cita expressamente o 13º, mas nenhuma fonte trata das férias. Como as férias são rendimento de incidência mensal tributado em separado, o motor aplica a redução olhando só o valor das férias (férias + 1/3). Se a Receita orientar que o limite de R$ 5.000,00 / R$ 7.350,00 considera férias e salário do mês somados, basta mudar `regrasVerba.ferias.aplicaReducao` para `false` ou ajustar o motor — o imposto das férias ficaria maior para quem ganha perto desses limites.
2. **Arredondamento do INSS.** Não há exemplo oficial do desconto no teto. O total de R$ 988,09 é o resultado matematicamente exato da tabela progressiva arredondado uma vez e é o valor que o cálculo por parcela a deduzir produz.
3. **Terço sobre o abono pecuniário.** Segue a posição da Receita (tributado). A Justiça do Trabalho tem decisões que tratam esse terço de outra forma; na folha de pagamento prevalece a orientação da Receita.
4. **Rescisão.** O motor não cobre situações que dependem de convenção coletiva, estabilidade, culpa recíproca, contrato a prazo rompido antes do fim, nem a indenização do art. 9º da Lei 7.238/1984. O FGTS estimado ignora juros e correção.

## 6. MEI e negócios

Conferência de 15/12/2026. Valores em centavos em `MEI_2026`, no [arquivo anual](../src/data/legal/2026.ts).

- MEI comum com limite anual de R$ 81.000 e mensal proporcional de R$ 6.750. MEI Caminhoneiro com R$ 251.600 anuais e R$ 20.966,67 por mês proporcional. Para jan–dez usa-se o teto anual. Na abertura após janeiro conta-se o mês de início inteiro até dezembro, inclusive. Exemplo de dois meses de caminhoneiro resulta em R$ 41.933,34. [LC 123, arts. 18-A e 18-F](https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp123.htm)
- Alerta para excesso até 20% e acima de 20%, com indicação de possível efeito retroativo. A data de efeito depende do início da atividade. [Portal do Empreendedor](https://www.gov.br/empresas-e-negocios/pt-br/empreendedor/perguntas-frequentes/)
- Contratação pelo MEI com contribuição patronal de 3% e FGTS de 8%. O modelo considera doze salários, 13º, terço das férias e benefícios constantes sem incidência. Calcula os encargos dos adicionais por parcela. O desconto do segurado integra o bruto. Para salário de R$ 1.800 e benefícios mensais de R$ 100, o mês comum custa R$ 2.098. Somam-se R$ 1.800, R$ 600 e R$ 264 aos doze meses, totalizando R$ 27.840. [eSocial](https://www.gov.br/esocial/pt-br/microempreendedor-individual/perguntas-frequentes/)
- Retenções usam bases e alíquotas escolhidas pelo usuário. A ferramenta calcula valores, sem classificar automaticamente serviços, municípios ou regimes. [NFS-e](https://www.gov.br/nfse/pt-br/perguntas-frequentes/teste-do-perguntas)

## 7. Finanças do dia a dia

Calendário conferido em 15/12/2026 e declarado em [calendario](../src/data/legal/2026.ts). A faixa coberta vai de 2024 a 2030. Consideramos os feriados nacionais fixos, inclusive 20 de novembro, e a Sexta-feira da Paixão conforme a referência federal de 2026. Para anos futuros usamos projeções do calendário. Pontos facultativos e feriados locais entram por opção do visitante. A contagem evita duplicidade entre fim de semana, feriado e folga cadastrada.

- [Calendário MGI de 2026](https://www.gov.br/gestao/pt-br/assuntos/noticias/2025/dezembro/confira-o-calendario-oficial-de-feriados-nacionais-e-pontos-facultativos-em-2026/)
- [Lei 662 com as atualizações dos feriados nacionais](https://www.planalto.gov.br/ccivil_03/leis/l0662.htm), [Lei 6.802 sobre 12 de outubro](https://www.planalto.gov.br/ccivil_03/leis/l6802.htm) e [Lei 14.759 sobre 20 de novembro](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2023/lei/l14759.htm).

Premissas de juros, amortizações e referências de mercado estão em [Finanças](FINANCAS.md). O reajuste usa o percentual selecionado pelo visitante e não determina as cláusulas aplicáveis ao contrato.

## 8. Trabalho e CLT complementar

Conferência de 15/12/2026. A extensão [TRABALHO_2026](../src/data/legal/2026.ts) contém as faixas e fontes das [cinco simulações](../src/lib/calc/trabalho.ts). Os [casos de referência](../src/lib/calc/trabalho.test.ts) usam centavos. Na virada anual, revisar também o ano das importações no componente e no motor.

- **CLT ou PJ.** Ano completo com onze salários líquidos, uma remuneração líquida de férias de 30 dias com terço, 13º e doze meses de benefícios. Reutiliza as regras das seções 1 a 5. Exclui FGTS da renda disponível. PJ usa notas nos meses ativos, tributação efetiva informada por nota e doze meses de custos. A nota de equilíbrio é aproximada porque a retenção é arredondada a cada nota.
- **Horas extras.** [CLT, arts. 59 e 73](https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452compilado.htm) e [Lei 605, art. 7º](https://www.planalto.gov.br/ccivil_03/leis/l0605.htm). Horas decimais de relógio para o regime urbano, com extra mínima de 50% e adicional noturno de 20%. A hora noturna equivale a 52min30s. Para horas regulares noturnas computar só o adicional. Na extra noturna aplicar os dois fatores. DSR estimado por rateio da parcela habitual pelos dias úteis, multiplicada pelos repousos e feriados sem duplicidade. Divisor e calendário são editáveis.
- **Seguro-desemprego formal.** [Tabela do MTE desde 11/01/2026](https://www.gov.br/trabalho-e-emprego/pt-br/noticias-e-conteudo/2026/janeiro/mte-reajusta-valores-do-beneficio-seguro-desemprego/), [requisitos](https://www.gov.br/trabalho-e-emprego/pt-br/servicos/trabalhador/seguro-desemprego/seguro-desemprego-formal/) e [Lei 7.998, arts. 3º e 4º](https://www.planalto.gov.br/ccivil_03/leis/l7998compilado.htm). Separar salários recentes de meses de vínculo aproveitáveis em 36 meses. Pela média de R$ 3.000, a faixa intermediária dá R$ 2.166,66 antes do arredondamento para R$ 2.167. Mostrar o valor de tabela e o arredondamento legal ao real superior. Simulação sem prorrogações, categorias especiais e verificação de renda ou benefícios.
- **FGTS.** [Depósitos](https://www.fgts.gov.br/Paginas/sobre-o-fgts/regras.aspx) de 8% ou 2% para aprendiz. Projeção nominal mensal constante mais os 13º integrais declarados. [Saque-aniversário](https://www.fgts.gov.br/Paginas/trabalhador/saque/saque-aniversario.aspx) pelas sete faixas, aplicadas separadamente ao saldo atual e projetado. Sem bloqueios, rendimentos, terço de férias, multa ou retiradas intermediárias.
- **Estágio.** [Lei 11.788, arts. 12 e 13](https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2008/lei/l11788.htm). Base de dias editável conforme o termo. Somar bolsa proporcional e transporte por deslocamento diário. Exibir à parte o saldo de 30 dias anuais de recesso proporcional por meses completos, descontando dias usados. O equivalente financeiro adota mês de 30 dias e não implica pagamento adicional.
