import type { TabelaLegal } from '../../data/legal/tipos';
import { arredondar, type Centavos } from './dinheiro';

export interface EntradaIrrf {
  /** Rendimento tributável bruto. É também a base da redução do imposto. */
  rendimento: Centavos;
  inss: Centavos;
  dependentes: number;
  pensao: Centavos;
  /** Padrão true. Verbas com tributação exclusiva podem não aceitar o desconto simplificado. */
  permiteSimplificado?: boolean;
  /** Padrão true. */
  aplicaReducao?: boolean;
}

export interface ResultadoIrrf {
  metodo: 'simplificado' | 'legal';
  deducoes: Centavos;
  base: Centavos;
  impostoSemReducao: Centavos;
  reducao: Centavos;
  total: Centavos;
  /** total / rendimento */
  aliquotaEfetiva: number;
}

function reducaoDoImposto(rendimento: Centavos, tabela: TabelaLegal): Centavos {
  const regra = tabela.irrf.reducao;
  if (!regra || rendimento >= regra.limiteReducao) return 0;
  if (rendimento <= regra.limiteIsencao) return regra.reducaoMaxima;
  return Math.max(0, arredondar(regra.constante - regra.fator * rendimento));
}

export function calcularIrrf(entrada: EntradaIrrf, tabela: TabelaLegal): ResultadoIrrf {
  const { rendimento, inss, dependentes, pensao, permiteSimplificado = true, aplicaReducao = true } = entrada;
  const { faixas, deducaoDependente, descontoSimplificado } = tabela.irrf;

  // Vale o método que deduz mais; no empate, as deduções legais.
  const deducoesLegais = inss + dependentes * deducaoDependente + pensao;
  const simplificado = permiteSimplificado && descontoSimplificado > deducoesLegais;
  const deducoes = simplificado ? descontoSimplificado : deducoesLegais;
  const base = Math.max(0, rendimento - deducoes);

  const faixa = faixas.find((f) => f.ate === null || base <= f.ate) ?? faixas.at(-1);
  if (!faixa) throw new Error('Tabela de IRRF sem faixas.');
  const impostoSemReducao = Math.max(0, arredondar(base * faixa.aliquota) - faixa.deducao);
  const reducao = aplicaReducao ? Math.min(impostoSemReducao, reducaoDoImposto(rendimento, tabela)) : 0;
  const total = impostoSemReducao - reducao;

  return {
    metodo: simplificado ? 'simplificado' : 'legal',
    deducoes,
    base,
    impostoSemReducao,
    reducao,
    total,
    aliquotaEfetiva: rendimento > 0 ? total / rendimento : 0,
  };
}
