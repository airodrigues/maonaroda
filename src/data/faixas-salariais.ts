import type { Centavos } from '../lib/calc/dinheiro';
import type { TabelaLegal } from './legal/tipos';

/** Uma página pronta de salário líquido: /trabalho/salario-liquido/{slug}/. */
export interface Faixa {
  slug: string;
  valor: Centavos;
  /** "R$ 5.000" ou "salário mínimo (R$ 1.621)". */
  rotulo: string;
}

const REAL = 100;

/** "R$ 5.000"; com centavos, "R$ 1.412,50". */
function reais(valor: Centavos): string {
  const casas = valor % REAL === 0 ? 0 : 2;
  const numero = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }).format(
    valor / REAL,
  );
  return `R$ ${numero}`;
}

/**
 * Salário mínimo do ano, R$ 1.500 a R$ 10.000 de 500 em 500 e R$ 11.000 a R$ 20.000 de
 * 1.000 em 1.000. Se o mínimo coincidir com uma faixa redonda, ela não se repete.
 */
export function listarFaixas(tabela: TabelaLegal): Faixa[] {
  const minimo = tabela.salarioMinimo;
  const redondas: Centavos[] = [];
  for (let v = 1500; v <= 10000; v += 500) redondas.push(v * REAL);
  for (let v = 11000; v <= 20000; v += 1000) redondas.push(v * REAL);

  return [
    { slug: 'salario-minimo', valor: minimo, rotulo: `salário mínimo (${reais(minimo)})` },
    ...redondas.filter((v) => v !== minimo).map((v) => ({ slug: String(v / REAL), valor: v, rotulo: reais(v) })),
  ].sort((a, b) => a.valor - b.valor);
}

export function vizinhas(faixa: Faixa, todas: Faixa[]): { anterior?: Faixa; proxima?: Faixa } {
  const i = todas.findIndex((f) => f.slug === faixa.slug);
  const anterior = todas[i - 1];
  const proxima = todas[i + 1];
  return { ...(i > 0 && anterior ? { anterior } : {}), ...(proxima ? { proxima } : {}) };
}
