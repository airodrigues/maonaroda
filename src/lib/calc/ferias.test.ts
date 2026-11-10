import { it, expect } from 'vitest';
import { TABELA_TESTE as T } from './__fixtures__/tabela-teste';
import { calcularFerias, validarFerias } from './ferias';

const base = { diasVendidos: 0, adiantar13: false, dependentes: 0, mediaAdicionais: 0, inicio: null };
it('30 dias de 1500', () => {
  const r = calcularFerias({ ...base, salario: 150000, dias: 30 }, T);
  expect(r).toMatchObject({ ferias: 150000, terco: 50000, abono: 0, liquido: 184118 });
  expect(r.inss.total).toBe(15882);
});
it('30 dias de 9000', () => {
  const r = calcularFerias({ ...base, salario: 900000, dias: 30 }, T);
  expect(r.inss.total).toBe(90886);
  expect(r.irrf.total).toBe(214133);
  expect(r.liquido).toBe(894981);
});
it('20 dias + venda de 10: abono sem INSS nem IRRF', () => {
  const r = calcularFerias({ ...base, salario: 150000, dias: 20, diasVendidos: 10 }, T);
  expect(r).toMatchObject({ ferias: 100000, terco: 33333, abono: 50000, tercoAbono: 16667, liquido: 190000 });
  expect(r.inss.total).toBe(10000);
});
it('adiantamento do 13º é metade do salário, sem descontos', () =>
  expect(calcularFerias({ ...base, salario: 150000, dias: 30, adiantar13: true }, T).adiantamento13).toBe(75000));
it('prazo de pagamento: 2 dias antes do início', () =>
  expect(calcularFerias({ ...base, salario: 150000, dias: 30, inicio: '2026-03-01' }, T).pagarAte).toBe('2026-02-27'));
it('valida', () => {
  const erro = (e: object) => validarFerias({ ...base, salario: 150000, dias: 30, ...e }).map((x) => x.campo);
  expect(erro({})).toEqual([]);
  expect(erro({ dias: 31 })).toContain('dias');
  expect(erro({ dias: 4 })).toContain('dias');               // mínimo 5
  expect(erro({ dias: 20, diasVendidos: 11 })).toContain('diasVendidos'); // máximo 10
  expect(erro({ dias: 25, diasVendidos: 10 })).toContain('diasVendidos'); // dias + vendidos ≤ 30
  expect(erro({ inicio: '2026-02-30' })).toContain('inicio');
});
