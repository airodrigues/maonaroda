# Mão na Roda — Ciclo 1: Fundação + CLT essencial

Data: 2026-11-10
Status: aguardando revisão

## 1. Objetivo

Construir o `maonaroda.com.br`, um site de ferramentas gratuitas (calculadoras, geradores e validadores) para o público brasileiro, hospedado no Cloudflare Pages.

O objetivo de negócio é ganhar tráfego orgânico e autoridade de domínio e, mais adiante, monetizar com anúncios discretos. O diferencial frente aos concorrentes é ser muito rápido, bonito, correto e sem anúncios intrusivos.

Esta spec cobre o **ciclo 1**: a fundação do site e as quatro calculadoras CLT essenciais. Os ciclos 2 a 5 estão registrados como roadmap na seção 12 e terão specs próprias.

### Critérios de sucesso do ciclo 1

- Site publicado no Cloudflare Pages com home, 4 páginas de assunto, 4 ferramentas, cerca de 40 páginas por faixa salarial e páginas institucionais.
- Nota 95 ou mais no Lighthouse (celular) em desempenho, acessibilidade, boas práticas e SEO, em todos os tipos de página.
- Layout conferido e bonito em celular, tablet e computador.
- Todos os motores de cálculo cobertos por testes com casos conferidos contra fontes oficiais.
- Adicionar uma nova ferramenta exige apenas: um motor de cálculo, um componente de interface e um arquivo de conteúdo.

### Fora do escopo do ciclo 1

- Ferramentas dos ciclos 2 a 5.
- Anúncios ativos e banner de cookies (apenas os espaços ficam reservados).
- Contas de usuário, backend, banco de dados ou qualquer API própria.
- Blog.

## 2. Decisões tomadas

| Tema | Decisão |
|---|---|
| Domínio | `maonaroda.com.br` |
| Hospedagem | Cloudflare Pages, site 100% estático |
| Stack | Astro + Svelte + Tailwind CSS + TypeScript |
| Direção visual | "Amarelo popular" (seção 5) |
| Home | "Busca primeiro" (seção 4.1) |
| Escopo de lançamento | Todas as ferramentas, construídas em 5 ciclos |
| Monetização | Anúncios no futuro; espaços reservados desde já |
| Privacidade | Nenhum dado digitado sai do navegador |

## 3. Arquitetura

Site estático gerado pelo Astro. As páginas são HTML puro; JavaScript só é carregado nos componentes interativos (calculadoras, busca, alternador de tema).

O código se divide em três camadas independentes:

### 3.1 Dados legais — `src/data/legal/`

Um arquivo TypeScript por ano (`2026.ts`, depois `2027.ts`) exportando um objeto tipado com:

- tabela progressiva do INSS (faixas, alíquotas, teto);
- tabela do IRRF mensal, dedução por dependente, desconto simplificado e regra de redução de 2026 (isenção até R$ 5.000 e redução parcial até R$ 7.350, Lei 15.270/2025);
- salário mínimo;
- percentuais de FGTS e multas rescisórias;
- para cada item, a fonte oficial (URL e nome da norma) e a data de conferência.

Um `index.ts` expõe o ano vigente. Os valores são conferidos nas fontes oficiais (Receita Federal, INSS/Ministério da Previdência, Planalto) durante a implementação; nenhum valor é escrito de memória.

### 3.2 Motores de cálculo — `src/lib/calc/`

Funções puras em TypeScript, sem dependência de interface nem de navegador. Recebem um objeto de entrada e a tabela legal, devolvem um objeto de resultado com o valor final e o detalhamento linha a linha.

- `inss.ts` — contribuição progressiva, detalhada por faixa.
- `irrf.ts` — base de cálculo, escolha automática entre desconto simplificado e deduções legais (a que resultar em menor imposto), redução de 2026.
- `salario-liquido.ts`
- `decimo-terceiro.ts`
- `ferias.ts`
- `rescisao.ts`
- `dinheiro.ts` — aritmética em centavos (inteiros) e arredondamento, para evitar erros de ponto flutuante.

Todo cálculo monetário é feito em centavos inteiros.

### 3.3 Interface — `src/components/` e `src/pages/`

- `src/components/ui/` — biblioteca compartilhada em Svelte: `CampoMoeda`, `CampoNumero`, `CampoData`, `Seletor`, `CartaoResultado`, `LinhaDetalhe`, `BotaoCopiar`, `BotaoCompartilhar`, `NumeroAnimado`.
- `src/components/ferramentas/` — um componente Svelte por ferramenta, que liga os campos ao motor de cálculo. O resultado atualiza enquanto a pessoa digita.
- `src/layouts/` — `Base.astro` (cabeçalho, rodapé, metadados) e `Ferramenta.astro` (template da seção 4.3).
- `src/components/site/` — componentes Astro estáticos: cabeçalho, rodapé, cartão de ferramenta, FAQ, trilha de navegação, espaço de anúncio.

### 3.4 Conteúdo — `src/content/ferramentas/`

Coleção de conteúdo do Astro, um arquivo Markdown por ferramenta, com esquema validado no build:

- `titulo`, `tituloConversa` (ex.: "Quanto cai na sua conta?"), `descricao`
- `assunto` (`trabalho` | `mei` | `financas` | `documentos`)
- `slug`, `icone`, `destaque` (aparece em "Mais usadas"), `palavrasChave` (para a busca)
- `faq` (lista de pergunta e resposta, mínimo 3)
- `fontes` (lista de nome e URL), `atualizadoEm`
- corpo em Markdown: a seção "Como calculamos"

A home, as páginas de assunto, o índice de busca, as ferramentas relacionadas e o sitemap são gerados a partir dessa coleção. O build falha se um arquivo estiver incompleto.

Os assuntos ficam em `src/data/assuntos.ts` (nome, slug, cor, texto introdutório).

## 4. Páginas

### 4.1 Mapa de URLs

| Página | URL |
|---|---|
| Home | `/` |
| Assunto | `/trabalho/`, `/mei/`, `/financas/`, `/documentos/` |
| Ferramenta | `/trabalho/salario-liquido/`, `/trabalho/decimo-terceiro/`, `/trabalho/ferias/`, `/trabalho/rescisao/` |
| Faixa salarial | `/trabalho/salario-liquido/5000/` |
| Institucional | `/sobre/`, `/metodologia/`, `/privacidade/` |
| Erro | `404` |

Todas as URLs terminam com barra. No ciclo 1, as páginas de assunto `/mei/`, `/financas/` e `/documentos/` existem e listam as ferramentas previstas com o selo "em breve" (sem link); elas ficam fora do sitemap e com `noindex` até terem ao menos uma ferramenta publicada.

### 4.2 Home ("Busca primeiro")

1. Faixa amarela com logotipo, navegação pelos 4 assuntos, título, subtítulo e campo de busca grande com atalhos para as ferramentas mais buscadas.
2. "Mais usadas": cartões das ferramentas com `destaque`, a primeira em tamanho maior.
3. "Por assunto": quatro cartões coloridos que levam às páginas de assunto, com a contagem de ferramentas.
4. Faixa de confiança: grátis, sem cadastro, dados não saem do navegador, regras atualizadas.
5. Rodapé com todos os links.

A busca é feita no navegador sobre um índice JSON pequeno gerado no build (título, descrição, palavras-chave), ignorando acentos e maiúsculas. Sem resultado, mostra as ferramentas mais usadas.

### 4.3 Template de ferramenta

1. Trilha de navegação (Home › Assunto › Ferramenta).
2. `tituloConversa` como H1 e uma linha de explicação.
3. Calculadora, visível sem rolar no celular.
4. Resultado: valor principal em destaque, detalhamento linha a linha, botões de copiar e compartilhar. O link compartilhado carrega as entradas nos parâmetros da URL.
5. Espaço reservado de anúncio (vazio no ciclo 1).
6. "Como calculamos": corpo do Markdown, fontes oficiais e data de atualização.
7. Perguntas frequentes.
8. Ferramentas relacionadas (mesmo assunto).
9. Aviso: o resultado é uma estimativa e não substitui o cálculo do RH, contador ou sindicato.

Nunca há anúncio entre o formulário e o resultado.

### 4.4 Páginas por faixa salarial

Cerca de 40 valores definidos em `src/data/faixas-salariais.ts`: o salário mínimo vigente e valores redondos de R$ 1.500 a R$ 20.000 (passo de R$ 500 até R$ 10.000, depois de R$ 1.000). Cada página, gerada no build, contém:

- a calculadora de salário líquido já preenchida com o valor;
- H1 e texto específicos ("Salário líquido de quem ganha R$ 5.000 em 2026");
- tabela dos descontos calculada no build para aquele valor (INSS por faixa, IRRF, alíquota efetiva);
- comparação com as duas faixas vizinhas, com links;
- visão anual: 12 salários líquidos, 13º e férias com 1/3;
- URL canônica própria.

O conteúdo numérico de cada página é distinto por construção, o que evita páginas quase idênticas.

### 4.5 Institucionais

- `/sobre/` — o que é o site e quem mantém.
- `/metodologia/` — como as regras são obtidas, conferidas e atualizadas; lista das fontes.
- `/privacidade/` — política em linguagem simples (LGPD): nada digitado é enviado; uso do Cloudflare Web Analytics sem cookies.

O texto de "quem mantém" depende de informação do proprietário e será solicitado na implementação.

## 5. Design system ("Amarelo popular")

### 5.1 Fundamentos

- **Cores de marca:** amarelo `#FFD60A`, preto `#141414`, fundo creme `#FFFBEA`, branco para cartões.
- **Cores de assunto:** trabalho amarelo `#FFD60A`, MEI verde `#B8F2C9`, finanças azul `#BFDDFF`, documentos rosa `#FFC9DE`.
- **Regra de contraste:** amarelo só em fundos e destaques, nunca como cor de texto sobre fundo claro. Todos os pares de texto e fundo atendem WCAG 2.1 AA.
- **Tipografia:** Bricolage Grotesque (títulos, peso 800) e Plus Jakarta Sans (texto e números, com algarismos tabulares nos valores). Fontes hospedadas no próprio site, formato WOFF2, com `font-display: swap` e pré-carregamento das duas principais.
- **Formas:** contorno preto de 2 a 2,5 px, cantos arredondados (12 a 18 px), sombra dura deslocada (`4px 4px 0`) em cartões e botões; ao pressionar, o elemento se desloca e a sombra diminui.
- **Ícones:** um único conjunto de ícones de traço em SVG embutido (Lucide). Sem emojis na interface.
- **Tom de voz:** direto e coloquial; termos técnicos explicados na hora.
- **Movimento:** contagem animada do resultado e resposta ao toque nos cartões; desativado com `prefers-reduced-motion`.
- **Modo escuro:** segue a preferência do sistema, com botão para alternar e escolha lembrada no navegador. No escuro, o fundo é quase preto, os cartões são cinza-escuro com contorno claro e o amarelo permanece como destaque.

As cores, fontes, raios e sombras são definidos como tokens no tema do Tailwind e variáveis CSS; nenhum componente usa valores soltos.

### 5.2 Responsividade (requisito)

O layout é desenhado primeiro para celular. Uma página só é considerada pronta depois de conferida em 375 px, 768 px e 1280 px.

- **Celular (até 639 px):** uma coluna; calculadora no topo e resultado logo abaixo; áreas de toque de no mínimo 44 px; teclado numérico nos campos de valor (`inputmode`); navegação em menu recolhido.
- **Tablet (640 a 1023 px):** grades de 2 colunas; formulário e resultado lado a lado na orientação horizontal.
- **Computador (1024 px ou mais):** formulário à esquerda e resultado fixo à direita (acompanha a rolagem); grades de 3 a 4 colunas; texto explicativo limitado a cerca de 70 caracteres por linha; largura máxima do conteúdo de 1200 px.

Nenhuma página tem rolagem horizontal em nenhuma largura.

### 5.3 Espaços de anúncio

Componente `EspacoAnuncio` com altura reservada, em duas posições: abaixo do resultado e no meio do texto explicativo. No ciclo 1 ele não renderiza nada visível e é controlado por uma única configuração (`anuncios: false`), de modo que ativar anúncios depois não desloca o layout.

## 6. Ferramentas do ciclo 1

Todas cobrem o empregado CLT comum com salário mensal fixo. Insalubridade, periculosidade, convenções coletivas específicas e empregado doméstico ficam fora.

### 6.1 Salário líquido — `/trabalho/salario-liquido/`

- **Entradas:** salário bruto; número de dependentes; pensão alimentícia; outros descontos (valor livre, ex.: vale-transporte, plano de saúde).
- **Saídas:** salário líquido; INSS detalhado por faixa; base do IRRF; IRRF com indicação do método aplicado (simplificado ou deduções legais) e da redução de 2026 quando houver; alíquota efetiva de cada um; barra visual da proporção líquido/descontos.

### 6.2 Décimo terceiro — `/trabalho/decimo-terceiro/`

- **Entradas:** salário bruto; meses trabalhados no ano (1 a 12; conta o mês com 15 dias ou mais); dependentes; média mensal de adicionais (horas extras, comissões), opcional.
- **Saídas:** valor bruto proporcional; 1ª parcela (metade, sem descontos); 2ª parcela com INSS e IRRF calculados sobre o total (tributação exclusiva, separada do salário); total líquido; datas-limite de pagamento (30 de novembro e 20 de dezembro).

### 6.3 Férias — `/trabalho/ferias/`

- **Entradas:** salário bruto; dias de férias (até 30); vender dias (abono pecuniário, até 1/3 do período); adiantar 1ª parcela do 13º; dependentes; média de adicionais, opcional; data de início, opcional.
- **Saídas:** remuneração das férias; 1/3 constitucional; abono pecuniário e seu 1/3 (sem INSS e sem IRRF); adiantamento do 13º; INSS e IRRF sobre as férias; total líquido; data-limite de pagamento (2 dias antes do início), quando a data for informada.

### 6.4 Rescisão — `/trabalho/rescisao/`

- **Entradas:** salário bruto; data de admissão; data de desligamento; motivo (sem justa causa, pedido de demissão, acordo consensual, justa causa, término de contrato de experiência); aviso prévio (trabalhado, indenizado, não cumprido); férias vencidas (sim/não); saldo do FGTS (opcional; se vazio, é estimado a partir do salário e do tempo de casa, com aviso de que é estimativa); dependentes.
- **Saídas:** saldo de salário; aviso prévio indenizado (30 dias mais 3 por ano completo, até 90; metade no acordo); 13º proporcional; férias vencidas e proporcionais com 1/3; descontos de INSS e IRRF nas verbas tributáveis; desconto do aviso não cumprido no pedido de demissão; total líquido; multa do FGTS (40% sem justa causa, 20% no acordo); quanto do FGTS pode ser sacado (100% sem justa causa, 80% no acordo); indicação de direito a seguro-desemprego.
- Cada motivo mostra somente as verbas a que dá direito, com uma linha explicando as que não se aplicam.

As regras de cada verba (incidência de INSS/IRRF, projeção do aviso prévio, contagem de avos) são conferidas na CLT e nas normas vigentes durante a implementação e documentadas em "Como calculamos".

## 7. SEO

- `<title>`, descrição e URL canônica por página.
- Open Graph e Twitter Card; imagem de compartilhamento gerada no build por página (nome da ferramenta no estilo amarelo), usando Satori.
- Dados estruturados JSON-LD: `WebApplication` nas ferramentas, `FAQPage` nas perguntas frequentes, `BreadcrumbList` na trilha, `Organization` na home.
- `sitemap.xml` e `robots.txt` gerados no build.
- Links internos automáticos: relacionadas, assunto, faixas vizinhas.
- `lang="pt-BR"` e HTML semântico (um H1 por página, hierarquia de títulos correta).
- Verificação no Google Search Console após a publicação.

## 8. Medição e privacidade

- Cloudflare Web Analytics (sem cookies, sem banner).
- Nenhuma entrada do usuário é enviada a servidor algum. Os parâmetros de URL usados para compartilhar ficam apenas no link gerado pelo próprio usuário.
- A ativação de anúncios exigirá banner de consentimento e revisão da política de privacidade; isso será tratado em spec própria.

## 9. Tratamento de erros

- Campos de moeda aceitam vírgula ou ponto e formatam durante a digitação.
- Valores impossíveis (negativos, data de desligamento anterior à admissão, mais de 30 dias de férias, venda acima de 1/3) mostram mensagem clara ao lado do campo, sem apagar o que foi digitado; o resultado fica oculto enquanto houver erro.
- Campos vazios não mostram erro; o resultado aparece quando os campos obrigatórios estão preenchidos.
- Link compartilhado com parâmetros inválidos abre a calculadora com os campos válidos preenchidos e ignora os demais.
- Sem JavaScript, a página mostra o texto, as tabelas e um aviso de que a calculadora precisa dele.
- Página 404 no estilo do site, com a busca e as ferramentas mais usadas.

## 10. Testes

- **Unidade (Vitest):** todos os motores de cálculo. Casos obrigatórios: limites exatos de cada faixa de INSS e IRRF; teto do INSS; salário mínimo; R$ 5.000 e R$ 7.350 e valores imediatamente acima e abaixo; cada motivo de rescisão; 13º e férias proporcionais. Os valores esperados são conferidos à mão contra as tabelas oficiais e, quando disponível, contra o simulador da Receita Federal.
- **Ponta a ponta (Playwright):** fluxo principal de cada ferramenta, busca da home, link compartilhado e alternância de tema, em 375, 768 e 1280 px; verificação de ausência de rolagem horizontal.
- **Acessibilidade:** verificação automática (axe) nas páginas-tipo.
- **Build:** validação do esquema de conteúdo e verificação de links internos quebrados.
- **Desempenho:** Lighthouse nas páginas-tipo (home, assunto, ferramenta, faixa) antes de publicar; meta de 95 ou mais.

## 11. Publicação

- Repositório Git local desde o início; depois, repositório no GitHub conectado ao Cloudflare Pages (build `npm run build`, saída `dist/`).
- Cada envio ao ramo principal publica o site; cada ramo de trabalho recebe um endereço de prévia.
- Arquivo `_headers` com cabeçalhos de segurança (CSP, `X-Content-Type-Options`, `Referrer-Policy`) e cache longo para arquivos com hash.
- Arquivo `_redirects` para normalizar barras finais, se necessário.
- Criar o repositório no GitHub, conectar ao Cloudflare Pages e apontar o domínio são ações do proprietário; a implementação entrega um passo a passo. Até lá, o site é conferido localmente.

## 12. Roadmap (specs futuras)

| Ciclo | Ferramentas |
|---|---|
| 2. CLT complementar | CLT vs PJ; horas extras e adicional noturno; seguro-desemprego; FGTS e saque-aniversário |
| 3. Finanças do dia a dia | Álcool ou gasolina; porcentagem; juros compostos e renda fixa; SAC vs Price com amortização; consumo de energia; dias úteis e contagem de dias; reajuste de aluguel; churrasco |
| 4. Documentos e fiscal | Gerador e validador de CPF, CNPJ (incluindo alfanumérico), PIS/PASEP, CNH e Inscrição Estadual por UF, com geração em lote e exportação CSV/JSON; leitor de chave de NF-e/CT-e; conversor OFX para Excel/CSV |
| 5. MEI e negócios | Precificação e margem; limite de faturamento MEI; custo de funcionário; QR Code Pix; recibo em PDF; link de WhatsApp; retenção de impostos na nota fiscal |

Ajustes já decididos para o roadmap:

- Bolsa-estágio será ferramenta própria, não uma página de faixa salarial.
- O recibo em PDF terá espaço para assinatura ou assinatura desenhada na tela, não assinatura digital com certificado.
- Na calculadora de energia, o usuário informa a tarifa da própria conta.
- Índices de mercado (CDI, Selic, poupança, IPCA, IGP-M) ficam num arquivo de dados único e são editáveis na tela.
