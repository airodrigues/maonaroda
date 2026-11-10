import type { TabelaLegal } from '../../data/legal/tipos';
import { porcentagem, type Centavos } from './dinheiro';

export interface LinhaInss { de: Centavos; ate: Centavos; aliquota: number; base: Centavos; valor: Centavos }
export interface ResultadoInss { total: Centavos; faixas: LinhaInss[]; aliquotaEfetiva: number }

/**
 * INSS progressivo: cada faixa cobra a sua alíquota só sobre o pedaço do salário
 * que cai dentro dela. O que passa do teto (fim da última faixa) não contribui.
 */
export function calcularInss(base: Centavos, tabela: TabelaLegal): ResultadoInss {
  const faixas: LinhaInss[] = [];
  let de = 0;
  for (const faixa of tabela.inss.faixas) {
    const baseFaixa = Math.min(base, faixa.ate) - de;
    if (baseFaixa <= 0) break;
    faixas.push({ de, ate: faixa.ate, aliquota: faixa.aliquota, base: baseFaixa, valor: porcentagem(baseFaixa, faixa.aliquota) });
    de = faixa.ate;
  }
  const total = faixas.reduce((soma, f) => soma + f.valor, 0);
  return { total, faixas, aliquotaEfetiva: base > 0 ? total / base : 0 };
}
