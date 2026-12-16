# Interface

A [especificação, seções 4 e 5](superpowers/specs/2026-11-10-maonaroda-fundacao-clt-design.md) define páginas e identidade. Os [tokens](../src/styles/global.css) e a [página inicial](../src/pages/index.astro) são as referências de implementação.

## Propostas da página inicial

Abra a [galeria local](mockups/index.html) no navegador. Os seletores trocam a proposta e a largura. Clique em uma imagem para abrir o PNG original. A busca, os menus e os campos desenhados são estáticos.

| Opção | Organização proposta | Decisão para avaliar |
| --- | --- | --- |
| A · Ilustração | Busca, [mascote](mockups/calculadora.svg) e quatro cartões coloridos | Quanto espaço dedicar à identidade visual antes da lista no celular? |
| B · Painel | Cálculo de salário líquido no início e atalhos para as demais ferramentas | O salário líquido deve ocupar a posição principal? |
| C · Perguntas | Busca central e uma pergunta por ferramenta, seguida pelo nome da calculadora | A linguagem da pergunta ajuda a escolher a ferramenta? |

O painel B usa o caso de R$ 5.000,00 sem dependentes da [tabela de referência](regras-legais-2026.md#salário-líquido-sem-dependentes). O gráfico mostra o percentual arredondado. As cores de assunto foram exploradas como acentos das quatro ferramentas. A coleção atual tem quatro ferramentas marcadas para publicação, todas de trabalho. As três alternativas experimentam mudanças na hierarquia descrita na seção 4.2 da especificação.

## Segunda rodada

A foi a preferida da primeira rodada. A pedido do usuário, D, E e F exploram identidades independentes da paleta e da tipografia atuais. Os três estudos usam as mesmas quatro calculadoras para facilitar a comparação.

| Opção | Identidade e organização | Material |
| --- | --- | --- |
| D · Baía | Fraunces e DM Sans. A busca fica sobre uma vista do Rio que muda entre dia e noite. Abaixo dela, cada opção explica o que a pessoa pode calcular. | [Paisagens](mockups/baia.png), dia na metade superior e noite na inferior |
| E · Miniaturas | Nunito, lilás e fundos em degradê. Quatro objetos identificam as ferramentas em uma grade de duas colunas, inclusive no celular. | [Miniaturas transparentes](mockups/miniaturas.png), na ordem da grade |
| F · Cartaz | Anton e Space Grotesk. Título em caixa alta, desenho geométrico em laranja e preto feito com Canvas e lista de ferramentas separadas por linhas. | [Referência de composição](mockups/f-claro-1280.png) |

<details>
<summary>Prompts das ilustrações geradas com a ferramenta integrada ImageGen</summary>

**D · Baía**

Use case: illustration-story. Create a perfectly SQUARE sheet containing TWO distinct very wide panoramic hero backgrounds stacked vertically, flush, no separation line, no frames, no text or UI anywhere. Precisely two equal halves each with a 2:1 aspect ratio, top half day, bottom half exactly same view at night. Brazilian coastal town on hills surrounding Guanabara Bay, Rio de Janeiro with Sugarloaf Mountain on the distant right third, selected dramatic tall coconut palms at extreme left and right, sunlit peach and pastel painted Brazilian hillside houses and terracotta roofs with lush emerald tropical plants forming two triangular wedges on the lower left and right edges, tiny sailboats on the turquoise bay, ocean horizon low at 75 percent of each illustration. Very strong art direction, premium midcentury screen printed Brazilian travel poster, bold clean cut-paper shapes, risograph dust texture and rich gouache grain. CENTRAL SKY is EMPTY as a large quiet typography safe area across the center 60% of the width, from the top down through 62% of the height of each panorama. No objects in this zone, no text. Top scene warm pale ivory and apricot sunrise sky, glowing butter yellow sun off left near the horizon, coral pinks and teal waters, soft wispy clouds near the side edges only. Bottom scene same place but deep ink blue and indigo sky, tiny stars with a slim crescent moon off to the left edge, distant periwinkle mountains, deep teal water with golden reflections and tiny glowing amber windows. Full bleed, no margins, no lettering, no typography, no logos.

**E · Miniaturas**

Use case: stylized-concept. A square, transparent background 2x2 sprite sheet for a Brazilian financial tools site, four separate high-end tactile 3D clay objects, like playful designer vinyl toys with delightful chunky round forms and subtle plastic texture. Invisible exact quadrant grid. Each miniature is completely isolated in the center of its quadrant and fills about 75% of that quadrant. Generous transparent gutters. Consistent front three-quarter isometric view slightly from above, beautiful soft light from upper left, gentle ambient occlusion and highlights, bold details, crisp silhouette. Top left: chunky violet-purple open wallet with bright green banknotes poking out, saffron clasp and a golden coin with a simple embossed star resting beside it. Top right: pink gift box with big glossy vermilion red ribbon and extravagant bow, tilted slightly, tiny orbiting stars. Bottom left: cute mint and deep green miniature palm tree on a small golden sandy island, a tiny cyan wave and coral beach ball at its foot. Bottom right: plump cobalt blue briefcase with lavender handle, orange buckles and white folded resignation letter sticking out, tiny orange check mark. Transparent background, NO ground, no platforms except sand under palm, NO text, no symbols of currency, no lettering, no numbers or labels, no frames.

</details>

## Página inicial configurável

O usuário escolheu E como padrão e pediu uma escolha global entre D, E e F. A página [index.astro](../src/pages/index.astro) usa uma única busca e lista de calculadoras de trabalho. O atributo `data-visual` em `html` seleciona a composição de [inicio.css](../src/styles/inicio.css). A seleção substitui a antiga hierarquia de destaques e cartões por assunto na home. As categorias continuam no menu e no rodapé. O tema claro ou escuro continua individual.

A [função pública](../functions/index.js) lê a chave `inicio` em Workers KV e aplica a escolha ao HTML antes de entregar a home. Ausência de configuração ou falha de leitura usa E. O [painel](../functions/admin.js) oferece prévias das páginas reais e salva a opção para as próximas visitas. Consulte a [configuração do painel](publicacao.md#painel-de-aparência).

## MEI e negócios

O mesmo visual salvo para a página inicial vale para a seção MEI e as ferramentas desse assunto. O catálogo recebe os tons de cada tema e as ilustrações 3D. A navegação comum continua disponível pelos links de assunto. Consulte [MEI e negócios](MEI.md) para saber como adicionar conteúdo ou validar uma ferramenta.

## Finanças do dia a dia

A escolha global D, E ou F alcança a página inicial, MEI e Finanças. O catálogo de Finanças organiza as oito ferramentas em até quatro colunas. Os controles dos gráficos alteram o mês em destaque, com valores equivalentes na tabela. A edição de taxas pelo visitante vale na simulação atual. Consulte [Finanças](FINANCAS.md) e [painel de índices](publicacao.md#painel-de-índices).

## Documentos e fiscal

O catálogo rosa reutiliza a grade de sete cartões de MEI e a seleção D, E ou F do painel, aplicada por [Pages Functions](../functions/documentos/). As sete miniaturas WebP ficam em [visuais/documentos](../public/visuais/documentos/). Os [controles da categoria](../src/styles/documentos.css) incluem regiões roláveis navegáveis pelo teclado, áreas de toque e os segmentos da chave fiscal. Consulte [Documentos e fiscal](DOCUMENTOS.md).

## Trabalho e CLT

O catálogo usa grade de nove miniaturas em até três colunas, com destaque amarelo. A home preserva os quatro atalhos originais e aponta para o catálogo completo. A seleção global se aplica a todas as rotas de assunto, inclusive faixas de salário, via [usaCatalogo](../src/data/assuntos.ts) e [Pages Functions](../functions/trabalho/). As cinco novas páginas compartilham [Trabalho.svelte](../src/components/ferramentas/Trabalho.svelte) e as [regras de 2026](regras-legais-2026.md#8-trabalho-e-clt-complementar).
