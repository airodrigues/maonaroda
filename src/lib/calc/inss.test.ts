import { it, expect } from 'vitest';
import { TABELA_TESTE as T } from './__fixtures__/tabela-teste';
import { calcularInss } from './inss';

it.each([
  [0, 0], [141200, 10590], [141201, 10590], [300000, 25882], [500000, 51882],
  [778602, 90886], [778603, 90886], [2000000, 90886],
])('INSS de %i = %i', (base, total) => expect(calcularInss(base, T).total).toBe(total));
it('detalha por faixa e soma o total', () => {
  const r = calcularInss(300000, T);
  expect(r.faixas.map((f) => f.valor)).toEqual([10590, 11292, 4000]);
  expect(r.faixas.reduce((s, f) => s + f.valor, 0)).toBe(r.total);
  expect(r.aliquotaEfetiva).toBeCloseTo(0.08627, 4);
});
it('base zero tem alíquota efetiva zero', () => expect(calcularInss(0, T).aliquotaEfetiva).toBe(0));
it('arredonda uma vez só, no total, como no cálculo pela parcela a deduzir', () => {
  // Exato: 10590 + 11292,12 + 16000,20 + 74,20 = 37956,52. Arredondando faixa a faixa daria 37956.
  const r = calcularInss(400533, T);
  expect(r.total).toBe(37957);
  expect(r.faixas.reduce((s, f) => s + f.valor, 0)).toBe(r.total);
});
