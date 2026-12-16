import { it, expect } from 'vitest';
import { calcularHoras, calcularSeguro, calcularFundo, calcularBolsa, calcularComparacao } from './trabalho';
it('hora urbana de 10 reais e reflexo de 1/6', () => {
  expect(calcularHoras(220000, 220, 10, 0, 0, 50, 20, 24, 4)).toMatchObject({
    extras: 15000,
    dsr: 2500,
    total: 17500,
  });
  expect(calcularHoras(220000, 220, 0, 7, 7, 50, 20, 24, 0)).toMatchObject({
    noturno: 1600,
    extrasNoite: 14400,
    total: 16000,
  });
  expect(() => calcularHoras(220000, 0, 1, 1, 1, 50, 20, 24, 0)).toThrow();
});
it('seguro considera carência separada do período de contagem', () => {
  expect(calcularSeguro([300000, 290000, 310000], 1, 12, 24)).toMatchObject({
    media: 300000,
    parcela: 216700,
    parcelas: 5,
    total: 1083500,
  });
  expect(calcularSeguro([180000], 2, 9, 10)).toMatchObject({ parcela: 162100, parcelas: 3 });
  expect(calcularSeguro([500000], 3, 6, 12)).toMatchObject({ base: 251865, parcelas: 4 });
  expect(calcularSeguro([280000], 1, 11, 30).total).toBe(0);
  expect(() => calcularSeguro([250000], 2, 10, 9)).toThrow();
});
it('saque atual, projeção e alíquota de aprendiz', () => {
  expect(calcularFundo(100000, 250000, 12, 1, false)).toMatchObject({
    mensal: 20000,
    saldo: 360000,
    saque: 45000,
    futuro: 123000,
  });
  expect(calcularFundo(0, 250000, 1, 0, true).saldo).toBe(5000);
  expect(() => calcularFundo(0, 250000, 1, 2, true)).toThrow();
});
it.each([
  [50000, 25000],
  [100000, 45000],
  [500000, 165000],
  [1000000, 265000],
  [1500000, 340000],
  [2000000, 390000],
  [3000000, 440000],
])('saque por faixa %i', (saldo, saque) => expect(calcularFundo(saldo, 0, 0, 0, false).saque).toBe(saque));
it('bolsa sem somar recesso ao pagamento mensal', () => {
  expect(calcularBolsa(120000, 22, 11, 1000, 10, 6, 5)).toEqual({
    bolsa: 60000,
    transporte: 10000,
    total: 70000,
    dias: 10,
    recesso: 40000,
  });
  expect(() => calcularBolsa(120000, 22, 23, 0, 0, 6, 0)).toThrow();
});
it('compara onze salários e um mês de férias com onze notas', () => {
  const r = calcularComparacao(120000, 0, 10000, 200000, 11, 10, 10000);
  expect(r).toMatchObject({ clt: 1600000, pj: 1860000, diferenca: 260000, impostos: 220000 });
  expect(() => calcularComparacao(120000, 0, 0, 200000, 11, 100, 0)).toThrow();
});
