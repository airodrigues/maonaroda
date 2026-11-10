import type { Fonte, TabelaLegal } from '../../../data/legal/tipos';

const FONTE_TESTE: Fonte = { nome: 'Tabela de teste', url: 'https://example.com/', conferidoEm: '2099-01-01' };

/**
 * Tabela fixa só para testar os algoritmos. NÃO é a tabela vigente:
 * os valores oficiais ficam em `src/data/legal/<ano>.ts`, com fonte e data de conferência.
 */
export const TABELA_TESTE: TabelaLegal = {
  ano: 2099,
  salarioMinimo: 141200,
  inss: {
    faixas: [
      { ate: 141200, aliquota: 0.075 },
      { ate: 266668, aliquota: 0.09 },
      { ate: 400003, aliquota: 0.12 },
      { ate: 778602, aliquota: 0.14 },
    ],
    fonte: FONTE_TESTE,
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
    reducao: { limiteIsencao: 500000, limiteReducao: 735000, reducaoMaxima: 31289, constante: 97862, fator: 0.133145 },
    fonte: FONTE_TESTE,
  },
  regrasVerba: {
    decimoTerceiro: { permiteSimplificado: false, aplicaReducao: false },
    ferias: { permiteSimplificado: false, aplicaReducao: false },
  },
  incidencias: {
    saldoSalario: { inss: true, irrf: true },
    decimoTerceiro: { inss: true, irrf: true },
    feriasGozadas: { inss: true, irrf: true },
    avisoIndenizado: { inss: false, irrf: false },
    feriasIndenizadas: { inss: false, irrf: false },
    abonoPecuniario: { inss: false, irrf: false },
    tercoAbonoPecuniario: { inss: false, irrf: false },
  },
  fgts: { aliquota: 0.08, multaSemJustaCausa: 0.4, multaAcordo: 0.2, saqueAcordo: 0.8 },
  fontes: [FONTE_TESTE],
};
