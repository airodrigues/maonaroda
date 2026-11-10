import { it, expect } from 'vitest';
import { TABELA_TESTE as T } from './__fixtures__/tabela-teste';
import { calcularDecimoTerceiro, validarDecimo } from './decimo-terceiro';

const calc = (salario: number, meses: number, extra = {}) =>
  calcularDecimoTerceiro({ salario, meses, dependentes: 0, mediaAdicionais: 0, ...extra }, T);
it('6 meses de 3000', () => {
  const r = calc(300000, 6);
  expect(r).toMatchObject({ bruto: 150000, primeiraParcela: 75000, segundaParcela: 63618, liquidoTotal: 138618 });
  expect(r.inss.total).toBe(11382);
  expect(r.irrf.total).toBe(0);
});
it('12 meses de 12000', () => {
  const r = calc(1200000, 12);
  expect(r.inss.total).toBe(90886);
  expect(r.irrf.total).toBe(214133);
  expect(r.segundaParcela).toBe(294981);
});
it('média de adicionais entra na base', () => expect(calc(300000, 12, { mediaAdicionais: 60000 }).bruto).toBe(360000));
it('usa regrasVerba.decimoTerceiro da tabela', () => {
  // TABELA_TESTE: sem simplificado e sem redução → 3000 × 12 meses paga 23,43 de IRRF
  expect(calc(300000, 12).irrf.total).toBe(2343);
});
it('valida meses de 1 a 12', () => {
  const e = { salario: 300000, dependentes: 0, mediaAdicionais: 0 };
  expect(validarDecimo({ ...e, meses: 12 })).toEqual([]);
  expect(validarDecimo({ ...e, meses: 0 })[0]?.campo).toBe('meses');
  expect(validarDecimo({ ...e, meses: 13 })[0]?.campo).toBe('meses');
  expect(validarDecimo({ ...e, meses: 2.5 })[0]?.campo).toBe('meses');
});
