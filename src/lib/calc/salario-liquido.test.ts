import { it, expect } from 'vitest';
import { TABELA_TESTE as T } from './__fixtures__/tabela-teste';
import { calcularSalarioLiquido, validarSalario } from './salario-liquido';

const calc = (bruto: number, extra = {}) => calcularSalarioLiquido({ bruto, dependentes: 0, pensao: 0, outrosDescontos: 0, ...extra }, T);
it.each([[300000, 274118], [500000, 448118], [600000, 496084], [1000000, 749981]])('líquido de %i = %i', (b, l) =>
  expect(calc(b).liquido).toBe(l));
it('outros descontos e pensão saem do líquido', () => {
  const r = calc(500000, { outrosDescontos: 30000 });
  expect(r.liquido).toBe(418118);
  expect(r.totalDescontos).toBe(81882);
});
it('descontos acima do bruto: líquido zero e aviso', () => {
  const r = calc(200000, { outrosDescontos: 900000 });
  expect(r.liquido).toBe(0);
  expect(r.descontosExcedemBruto).toBe(true);
});
it('valida', () => {
  expect(validarSalario({ bruto: 500000, dependentes: 0, pensao: 0, outrosDescontos: 0 })).toEqual([]);
  expect(validarSalario({ bruto: 500000, dependentes: -1, pensao: 0, outrosDescontos: 0 })[0]?.campo).toBe('dependentes');
  expect(validarSalario({ bruto: 500000, dependentes: 21, pensao: 0, outrosDescontos: 0 })[0]?.campo).toBe('dependentes');
});
