import type { Fonte, TabelaLegal } from './tipos';

/**
 * Valores legais de 2026. Cada número aqui foi conferido na fonte oficial indicada;
 * a norma, o trecho e as contas de conferência estão em docs/regras-legais-2026.md.
 * Não altere um valor sem atualizar a fonte e a data de conferência.
 */
const CONFERIDO_EM = '2026-11-10';

const fonte = (nome: string, url: string): Fonte => ({ nome, url, conferidoEm: CONFERIDO_EM });

const FONTE_SALARIO_MINIMO = fonte(
  'Decreto nº 12.797, de 23/12/2025 (salário mínimo de 2026)',
  'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/d12797.htm',
);
const FONTE_INSS = fonte(
  'INSS — Tabela de contribuição mensal (Portaria Interministerial MPS/MF nº 13, de 09/01/2026)',
  'https://www.gov.br/inss/pt-br/direitos-e-deveres/inscricao-e-contribuicao/tabela-de-contribuicao-mensal',
);
const FONTE_IRRF = fonte(
  'Receita Federal — Tributação de 2026 (tabela mensal e tabela de redução)',
  'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026',
);

export const TABELA_2026: TabelaLegal = {
  ano: 2026,
  salarioMinimo: 162100,
  inss: {
    faixas: [
      { ate: 162100, aliquota: 0.075 },
      { ate: 290284, aliquota: 0.09 },
      { ate: 435427, aliquota: 0.12 },
      { ate: 847555, aliquota: 0.14 },
    ],
    fonte: FONTE_INSS,
  },
  irrf: {
    faixas: [
      { ate: 242880, aliquota: 0, deducao: 0 },
      { ate: 282665, aliquota: 0.075, deducao: 18216 },
      { ate: 375105, aliquota: 0.15, deducao: 39416 },
      { ate: 466468, aliquota: 0.225, deducao: 67549 },
      { ate: null, aliquota: 0.275, deducao: 90873 },
    ],
    deducaoDependente: 18959,
    descontoSimplificado: 60720,
    // Lei 9.250/1995, art. 3º-A (incluído pela Lei 15.270/2025).
    reducao: { limiteIsencao: 500000, limiteReducao: 735000, reducaoMaxima: 31289, constante: 97862, fator: 0.133145 },
    fonte: FONTE_IRRF,
  },
  regrasVerba: {
    // Desconto simplificado comparado em separado em cada cálculo (eSocial, pergunta 14.2);
    // redução aplicada ao 13º por previsão expressa (Lei 9.250, art. 3º-A, § 3º).
    decimoTerceiro: { permiteSimplificado: true, aplicaReducao: true },
    // Férias são rendimento de incidência mensal, tributado em separado. A redução é aplicada
    // sobre o valor das férias por interpretação — ver "Pontos de interpretação" no documento.
    ferias: { permiteSimplificado: true, aplicaReducao: true },
  },
  incidencias: {
    saldoSalario: { inss: true, irrf: true },
    decimoTerceiro: { inss: true, irrf: true },
    feriasGozadas: { inss: true, irrf: true },
    avisoIndenizado: { inss: false, irrf: false },
    feriasIndenizadas: { inss: false, irrf: false },
    abonoPecuniario: { inss: false, irrf: false },
    tercoAbonoPecuniario: { inss: true, irrf: true },
  },
  fgts: { aliquota: 0.08, multaSemJustaCausa: 0.4, multaAcordo: 0.2, saqueAcordo: 0.8 },
  fontes: [
    FONTE_SALARIO_MINIMO,
    FONTE_INSS,
    FONTE_IRRF,
    fonte(
      'Lei nº 15.270, de 26/11/2025 (redução do imposto de renda mensal)',
      'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15270.htm',
    ),
    fonte(
      'Receita Federal — orientação às fontes pagadoras sobre o cálculo da redução',
      'https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2025/dezembro/receita-federal-orienta-fontes-pagadoras-e-contribuintes-a-calcular-a-reducao-do-imposto-de-renda-a-partir-de-1o-de-janeiro-de-2026',
    ),
    fonte(
      'eSocial — Perguntas frequentes, 14.2 (desconto simplificado em férias e 13º)',
      'https://www.gov.br/esocial/pt-br/empresas/perguntas-frequentes/perguntas-frequentes-producao-empresas-e-ambiente-de-testes',
    ),
    fonte(
      'Lei nº 8.212/1991, art. 28, §§ 7º e 9º (o que entra na base do INSS)',
      'https://www.planalto.gov.br/ccivil_03/leis/l8212cons.htm',
    ),
    fonte(
      'PGFN — contribuições previdenciárias: aviso prévio indenizado (STJ, Tema 478) e 13º sobre o aviso (Tema 1170)',
      'https://www.gov.br/pgfn/pt-br/cidadania-tributaria/por-assunto/tributacao-sobre-a-folhas-de-salarios-e-outras/contribuicoes-previdenciarias-1/patronal-ou-dos-empregadores',
    ),
    fonte(
      'Lei nº 7.713/1988, art. 6º, V (isenção de aviso prévio indenizado e FGTS)',
      'https://www.planalto.gov.br/ccivil_03/leis/l7713.htm',
    ),
    fonte(
      'Receita Federal — Rendimentos do trabalho (abono pecuniário, aviso prévio e indenizações)',
      'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/preenchimento/manual-mir/rendimentos/rendimentos-do-trabalho',
    ),
    fonte(
      'Receita Federal — atos sobre abono pecuniário, terço de férias e férias indenizadas',
      'https://normas.receita.fazenda.gov.br/sijut2consulta/consulta.action?termoBusca=abono+pecuniario',
    ),
    fonte(
      'Lei nº 12.506/2011 (aviso prévio proporcional)',
      'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12506.htm',
    ),
    fonte(
      'Lei nº 13.467/2017 (CLT, arts. 477 e 484-A: prazo de pagamento e demissão por acordo)',
      'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2017/lei/l13467.htm',
    ),
    fonte(
      'Lei nº 8.036/1990, arts. 15, 18 e 20 (FGTS: depósito, multa e saque)',
      'https://www.planalto.gov.br/ccivil_03/leis/l8036consol.htm',
    ),
    fonte(
      'Lei nº 7.998/1990, art. 3º (seguro-desemprego)',
      'https://www.planalto.gov.br/ccivil_03/leis/l7998.htm',
    ),
  ],
};

export const MEI_2026 = {
  comum: { anual: 8100000, mensal: 675000 },
  caminhoneiro: { anual: 25160000, mensal: 2096667 },
  excesso: 0.2,
  contribuicaoPatronal: 0.03,
  conferidoEm: '2026-12-15',
  fontes: [
    'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp123.htm',
    'https://www.gov.br/esocial/pt-br/microempreendedor-individual/perguntas-frequentes/',
    'https://www.gov.br/empresas-e-negocios/pt-br/empreendedor/perguntas-frequentes/',
  ],
};

export const calendario = {
  conferidoEm: '2026-12-15',
  fonte: 'https://www.gov.br/gestao/pt-br/assuntos/noticias/2025/dezembro/confira-o-calendario-oficial-de-feriados-nacionais-e-pontos-facultativos-em-2026/',
  fixos: {
    '01-01':'Confraternização Universal',
    '04-21':'Tiradentes',
    '05-01':'Dia do Trabalho',
    '09-07':'Independência do Brasil',
    '10-12':'Nossa Senhora Aparecida',
    '11-02':'Finados',
    '11-15':'Proclamação da República',
    '11-20':'Consciência Negra',
    '12-25':'Natal',
  } as Record<string,string>,
  paixao: {2024:'03-29',2025:'04-18',2026:'04-03',2027:'03-26',2028:'04-14',2029:'03-30',2030:'04-19'} as Record<number,string>,
};

export const TRABALHO_2026 = {
  conferidoEm: '2026-12-15',
  fontes: [
    'https://www.gov.br/trabalho-e-emprego/pt-br/noticias-e-conteudo/2026/janeiro/mte-reajusta-valores-do-beneficio-seguro-desemprego/',
    'https://www.gov.br/trabalho-e-emprego/pt-br/servicos/trabalhador/seguro-desemprego/seguro-desemprego-formal/',
    'https://www.planalto.gov.br/ccivil_03/leis/l7998compilado.htm',
    'https://www.fgts.gov.br/Paginas/trabalhador/saque/saque-aniversario.aspx',
    'https://www.fgts.gov.br/Paginas/sobre-o-fgts/regras.aspx',
    'https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452compilado.htm',
    'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2008/lei/l11788.htm',
    'https://www.planalto.gov.br/ccivil_03/leis/l0605.htm',
    'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026',
    'https://www.gov.br/inss/pt-br/direitos-e-deveres/inscricao-e-contribuicao/tabela-de-contribuicao-mensal',
  ],
  seguro: {
    vigencia: '2026-01-11',
    primeira: 222217, segunda: 370399, fixa: 177774, teto: 251865,
    inicial: 0.8, excedente: 0.5, periodo: 36,
    pedidos: [
      { minimo: 12, janela: 18 },
      { minimo: 9, janela: 12 },
      { minimo: 6, janela: 6 },
    ],
    parcelas: [{ meses: 24, quantidade: 5 }, { meses: 12, quantidade: 4 }, { meses: 6, quantidade: 3 }],
  },
  horas: { extra: 50, noturno: 20, minutosNoturnos: 52.5 },
  recessoAnual: 30,
  aprendiz: 0.02,
  saque: [
    { ate: 50000, taxa: 0.5, adicional: 0 },
    { ate: 100000, taxa: 0.4, adicional: 5000 },
    { ate: 500000, taxa: 0.3, adicional: 15000 },
    { ate: 1000000, taxa: 0.2, adicional: 65000 },
    { ate: 1500000, taxa: 0.15, adicional: 115000 },
    { ate: 2000000, taxa: 0.1, adicional: 190000 },
    { ate: null, taxa: 0.05, adicional: 290000 },
  ],
};
