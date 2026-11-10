import { it, expect } from 'vitest';
import { TABELA_TESTE as T } from './__fixtures__/tabela-teste';
import { calcularInss } from './inss';
import { calcularIrrf, type EntradaIrrf } from './irrf';

const irrf = (rendimento: number, extra: Partial<EntradaIrrf> = {}) =>
  calcularIrrf({ rendimento, inss: calcularInss(rendimento, T).total, dependentes: 0, pensao: 0, ...extra }, T);

it('3000: simplificado, isento', () => {
  const r = irrf(300000);
  expect(r).toMatchObject({ metodo: 'simplificado', deducoes: 60720, base: 239280, total: 0 });
});
it('5000: imposto 312,89 zerado pela redução', () => {
  expect(irrf(500000)).toMatchObject({ metodo: 'simplificado', base: 439280, impostoSemReducao: 31289, reducao: 31289, total: 0 });
});
it('6000: deduções legais e redução parcial', () => {
  expect(irrf(600000)).toMatchObject({ metodo: 'legal', deducoes: 65882, base: 534118, impostoSemReducao: 56009, reducao: 17975, total: 38034 });
});
it('7350 e acima: sem redução', () => {
  expect(irrf(735000).reducao).toBe(0);
  expect(irrf(1000000)).toMatchObject({ base: 909114, impostoSemReducao: 159133, reducao: 0, total: 159133 });
});
it('5000 com 2 dependentes: legal, redução limitada ao imposto', () => {
  expect(irrf(500000, { dependentes: 2 })).toMatchObject({ metodo: 'legal', deducoes: 89800, base: 410200, impostoSemReducao: 24746, reducao: 24746, total: 0 });
});
it('opções desligam simplificado e redução', () => {
  const r = irrf(300000, { permiteSimplificado: false, aplicaReducao: false });
  expect(r).toMatchObject({ metodo: 'legal', base: 274118, total: 2343 });
});
it('tabela sem redução (reducao: null) não reduz', () => {
  expect(calcularIrrf({ rendimento: 500000, inss: 51882, dependentes: 0, pensao: 0 }, { ...T, irrf: { ...T.irrf, reducao: null } }).total).toBe(31289);
});
it('deduções maiores que o rendimento não geram base negativa', () => {
  expect(irrf(200000, { pensao: 500000 })).toMatchObject({ base: 0, total: 0 });
});
