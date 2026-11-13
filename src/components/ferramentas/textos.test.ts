import { describe, it, expect } from 'vitest';
import { TABELA_TESTE } from '../../lib/calc/__fixtures__/tabela-teste';
import { detalheIrrf, faixaInss, textoReducao } from './textos';

describe('textos do detalhamento', () => {
  it('alíquota da faixa sem casa decimal inútil', () => {
    expect(faixaInss(0.09, 128184)).toBe('9% sobre R$ 1.281,84');
    expect(faixaInss(0.075, 162100)).toBe('7,5% sobre R$ 1.621,00');
  });

  it('IRRF diz o método e a base', () => {
    const base = { base: 535849, deducoes: 64151, aliquotaEfetiva: 0.0641833 };
    expect(detalheIrrf({ ...base, metodo: 'legal' }, 'INSS, dependentes e pensão')).toBe(
      'Alíquota efetiva de 6,4%. Base de R$ 5.358,49, com deduções legais de R$ 641,51 (INSS, dependentes e pensão).',
    );
    expect(detalheIrrf({ ...base, metodo: 'simplificado', deducoes: 60720 }, 'INSS e dependentes')).toBe(
      'Alíquota efetiva de 6,4%. Base de R$ 5.358,49, com desconto simplificado de R$ 607,20.',
    );
  });

  it('redução lida da tabela', () => {
    const tabela = {
      ...TABELA_TESTE,
      irrf: { ...TABELA_TESTE.irrf, reducao: { limiteIsencao: 100, limiteReducao: 200000, reducaoMaxima: 5000, constante: 0, fator: 0 } },
    };
    expect(textoReducao(tabela)).toBe('A lei abate até R$ 50,00 do imposto de quem ganha menos de R$ 2.000,00.');
    expect(textoReducao({ ...TABELA_TESTE, irrf: { ...TABELA_TESTE.irrf, reducao: null } })).toBe('');
  });
});
