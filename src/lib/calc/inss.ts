import type { TabelaLegal } from '../../data/legal/tipos';
import { arredondar, type Centavos } from './dinheiro';

export interface LinhaInss { de: Centavos; ate: Centavos; aliquota: number; base: Centavos; valor: Centavos }
export interface ResultadoInss { total: Centavos; faixas: LinhaInss[]; aliquotaEfetiva: number }

/**
 * INSS progressivo: cada faixa cobra a sua alíquota só sobre o pedaço do salário
 * que cai dentro dela. O que passa do teto (fim da última faixa) não contribui.
 *
 * O arredondamento acontece uma vez só, no total — é o mesmo resultado do cálculo
 * pela "parcela a deduzir" que as folhas de pagamento usam. O valor mostrado em cada
 * faixa é a diferença entre os acumulados arredondados, para a soma das linhas bater
 * com o total. Ver docs/regras-legais-2026.md, "Arredondamento".
 */
export function calcularInss(base: Centavos, tabela: TabelaLegal): ResultadoInss {
  const faixas: LinhaInss[] = [];
  let de = 0;
  let acumuladoExato = 0;
  let total = 0;
  for (const faixa of tabela.inss.faixas) {
    const baseFaixa = Math.min(base, faixa.ate) - de;
    if (baseFaixa <= 0) break;
    acumuladoExato += baseFaixa * faixa.aliquota;
    const acumulado = arredondar(acumuladoExato);
    faixas.push({ de, ate: faixa.ate, aliquota: faixa.aliquota, base: baseFaixa, valor: acumulado - total });
    total = acumulado;
    de = faixa.ate;
  }
  return { total, faixas, aliquotaEfetiva: base > 0 ? total / base : 0 };
}
