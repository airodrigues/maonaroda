import { describe, it, expect } from 'vitest';
import { TABELA_TESTE } from '../lib/calc/__fixtures__/tabela-teste';
import { listarFaixas, vizinhas } from './faixas-salariais';

describe('faixas salariais', () => {
  const faixas = listarFaixas(TABELA_TESTE);

  it('salário mínimo, de 1.500 a 10.000 de 500 em 500 e de 11.000 a 20.000 de 1.000 em 1.000', () => {
    expect(faixas).toHaveLength(29);
    expect(faixas[0]).toMatchObject({ slug: 'salario-minimo', valor: 141200 });
    const slugs = faixas.map((f) => f.slug);
    expect(slugs).toContain('5000');
    expect(slugs).toContain('20000');
    expect(slugs).not.toContain('10500');
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(faixas.map((f) => f.valor)).toEqual([...faixas.map((f) => f.valor)].sort((a, b) => a - b));
  });

  it('rótulo em reais', () => {
    expect(faixas.find((f) => f.slug === '5000')?.rotulo).toBe('R$ 5.000');
    expect(faixas[0]?.rotulo).toBe('salário mínimo (R$ 1.412)');
  });

  it('não duplica o salário mínimo quando ele cai numa faixa redonda', () => {
    const redondo = listarFaixas({ ...TABELA_TESTE, salarioMinimo: 150000 });
    expect(redondo).toHaveLength(28);
    expect(redondo[0]).toMatchObject({ slug: 'salario-minimo', valor: 150000 });
    expect(redondo.map((f) => f.slug)).not.toContain('1500');
  });

  it('vizinhas', () => {
    expect(vizinhas(faixas[0]!, faixas).anterior).toBeUndefined();
    expect(vizinhas(faixas[0]!, faixas).proxima?.slug).toBe('1500');
    const cinco = faixas.find((f) => f.slug === '5000')!;
    expect(vizinhas(cinco, faixas)).toMatchObject({ anterior: { slug: '4500' }, proxima: { slug: '5500' } });
    expect(vizinhas(faixas.at(-1)!, faixas).proxima).toBeUndefined();
  });
});
