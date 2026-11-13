// Frases do detalhamento repetidas entre as calculadoras. Valores legais vêm sempre da tabela.
import type { TabelaLegal } from '../../data/legal/tipos';
import { formatarMoeda, formatarPercentual, type Centavos } from '../../lib/calc/dinheiro';
import type { ResultadoIrrf } from '../../lib/calc/irrf';

/** "9% sobre R$ 1.281,84"; "7,5%" mantém a casa decimal, "9,0%" não. */
export function faixaInss(aliquota: number, base: Centavos): string {
  const casas = Math.round(aliquota * 1000) % 10 === 0 ? 0 : 1;
  return `${formatarPercentual(aliquota, casas)} sobre ${formatarMoeda(base)}`;
}

/**
 * Explica a base do IRRF e o método que venceu.
 * @param deducoesLegais o que entra nas deduções legais desta verba ("INSS e dependentes").
 */
export function detalheIrrf(
  irrf: Pick<ResultadoIrrf, 'metodo' | 'base' | 'deducoes' | 'aliquotaEfetiva'>,
  deducoesLegais: string,
): string {
  const metodo =
    irrf.metodo === 'simplificado'
      ? `desconto simplificado de ${formatarMoeda(irrf.deducoes)}`
      : `deduções legais de ${formatarMoeda(irrf.deducoes)} (${deducoesLegais})`;
  return `Alíquota efetiva de ${formatarPercentual(irrf.aliquotaEfetiva)}. Base de ${formatarMoeda(irrf.base)}, com ${metodo}.`;
}

/** Frase sobre a redução do imposto do ano; vazia se a tabela não tem redução. */
export function textoReducao(tabela: TabelaLegal): string {
  const regra = tabela.irrf.reducao;
  if (!regra) return '';
  return `A lei abate até ${formatarMoeda(regra.reducaoMaxima)} do imposto de quem ganha menos de ${formatarMoeda(regra.limiteReducao)}.`;
}
