import { expect, it } from 'vitest';
import { combustivel, porcentagens, energia, dias, compras, reajuste } from './cotidiano';
import { aplicacao, financiar, taxaMensal } from './simulacao';
it('empate e economia pelo consumo real', () => {
  expect(combustivel(4000, 6000, 800, 1200, 500).economia).toBe(0);
  expect(combustivel(4000, 6000, 1000, 1200, 500).economia).toBe(5000);
});
it('variação, base zero e aumento acima de cem', () => {
  expect(porcentagens('variacao', 80, 100)).toBe(25);
  expect(porcentagens('variacao', 100, 80)).toBe(-20);
  expect(porcentagens('variacao', 0, 5)).toBeNull();
  expect(porcentagens('aumento', 100, 150)).toBe(250);
  expect(porcentagens('inversa', 80, 20)).toBe(25);
});
it('tarifa com precisão e índice negativo', () => {
  expect(energia(1000, 1, 30, 20, 850000)).toEqual({ kwh: 10, custo: 850 });
  expect(reajuste(200000, -2)).toBe(196000);
});
it('feriado em domingo não desconta duas vezes', () => {
  expect(dias('2026-11-13', '2026-11-16', true, true, [])).toMatchObject({ corridos: 4, uteis: 2 });
  expect(dias('2026-11-19', '2026-11-23', true, true, ['2026-11-20', '2026-11-23'])).toMatchObject({
    uteis: 1,
  });
  expect(dias('2026-02-17', '2026-02-17', true, true, []).uteis).toBe(1);
  expect(dias('2024-02-28', '2024-03-01', false, true, []).uteis).toBe(2);
});
it('arredonda por embalagem', () =>
  expect(compras(5, 400, 1, 1500, 3000)).toEqual({ quantidade: 2000, pacotes: 2, total: 6000 }));
it('juros no saldo anterior, aporte no fim do mês', () => {
  expect(aplicacao(100000, 10000, 2, 0.01).at(-1)).toEqual([2, 120000, 2110, 122110]);
  expect(aplicacao(0, 100, 12, 0).at(-1)?.at(-1)).toBe(1200);
  expect(taxaMensal(12.682503, true)).toBeCloseTo(0.01, 7);
});
for (const sistema of ['SAC', 'Price'] as const) {
  it(sistema + ' fecha o saldo e compara estratégias', () => {
    const simular = (taxa: number, extra: number, reduzir: boolean) =>
      financiar(sistema, 120000, 12, taxa, [{ mes: 1, valor: extra }], reduzir);
    expect(simular(0, 0, false).linhas[0]?.[1]).toBe(10000);
    const normal = simular(0.01, 0, false);
    expect(normal.linhas[0]?.[1]).toBe(sistema === 'SAC' ? 11200 : 10662);
    expect(normal.linhas.at(-1)?.at(-1)).toBe(0);
    expect(simular(0.01, 200000, true).linhas.length).toBe(1);
    expect(simular(0.01, 30000, true).linhas.length).toBeLessThan(12);
    expect(simular(0.01, 30000, false).juros).toBeLessThan(normal.juros);
    for (const conta of [normal, simular(0.01, 30000, true), simular(0.01, 30000, false)]) {
      expect(conta.linhas.reduce((s, l) => s + l[3]! + l[4]!, 0)).toBe(120000);
    }
  });
}
