import { describe, it, expect } from 'vitest';
import { dataValida } from '../../lib/calc/datas';
import { calcularDecimoTerceiro } from '../../lib/calc/decimo-terceiro';
import { calcularFerias } from '../../lib/calc/ferias';
import { calcularInss } from '../../lib/calc/inss';
import { calcularIrrf } from '../../lib/calc/irrf';
import { calcularRescisao } from '../../lib/calc/rescisao';
import { calcularSalarioLiquido } from '../../lib/calc/salario-liquido';
import { TABELA_2026 as T } from './2026';
import { TABELAS, tabelaVigente } from './index';
import type { Fonte } from './tipos';

describe('estrutura da tabela de 2026', () => {
  it('faixas do INSS em ordem crescente, com alíquotas entre 0 e 1', () => {
    const faixas = T.inss.faixas;
    expect(faixas.length).toBeGreaterThan(0);
    faixas.forEach((f, i) => {
      expect(f.aliquota).toBeGreaterThan(0);
      expect(f.aliquota).toBeLessThan(1);
      if (i > 0) {
        expect(f.ate).toBeGreaterThan(faixas[i - 1]!.ate);
        expect(f.aliquota).toBeGreaterThan(faixas[i - 1]!.aliquota);
      }
    });
    expect(faixas[0]!.ate).toBe(T.salarioMinimo);
  });

  it('faixas do IRRF em ordem crescente e contíguas, a última sem limite', () => {
    const faixas = T.irrf.faixas;
    faixas.forEach((f, i) => {
      expect(f.aliquota).toBeGreaterThanOrEqual(0);
      expect(f.aliquota).toBeLessThan(1);
      const ultima = i === faixas.length - 1;
      expect(f.ate === null).toBe(ultima);
      if (i > 0) expect(f.ate ?? Infinity).toBeGreaterThan(faixas[i - 1]!.ate!);
    });
    // Contígua: o imposto não dá salto na virada de faixa (diferença de arredondamento de até 1 centavo).
    for (let i = 1; i < faixas.length; i++) {
      const limite = faixas[i - 1]!.ate!;
      const antes = limite * faixas[i - 1]!.aliquota - faixas[i - 1]!.deducao;
      const depois = limite * faixas[i]!.aliquota - faixas[i]!.deducao;
      expect(Math.abs(antes - depois)).toBeLessThanOrEqual(1);
    }
  });

  it('desconto simplificado é 25% da faixa isenta e a redução zera no limite superior', () => {
    expect(T.irrf.descontoSimplificado).toBe(T.irrf.faixas[0]!.ate! / 4);
    const r = T.irrf.reducao!;
    expect(Math.abs(r.constante - r.fator * r.limiteReducao)).toBeLessThan(1);
    expect(Math.abs(r.constante - r.fator * r.limiteIsencao - r.reducaoMaxima)).toBeLessThan(1);
  });

  it('toda fonte é oficial (https, domínio gov.br) e tem data de conferência válida', () => {
    const fontes: Fonte[] = [T.inss.fonte, T.irrf.fonte, ...T.fontes];
    expect(T.fontes.length).toBeGreaterThan(0);
    for (const fonte of fontes) {
      const url = new URL(fonte.url);
      expect(url.protocol).toBe('https:');
      expect(url.hostname.endsWith('.gov.br')).toBe(true);
      expect(dataValida(fonte.conferidoEm)).toBe(true);
      expect(fonte.nome.length).toBeGreaterThan(0);
    }
  });

  it('tabelaVigente devolve a tabela do ano, ou a mais recente anterior', () => {
    expect(TABELAS[2026]).toBe(T);
    expect(tabelaVigente(2026)).toBe(T);
    expect(tabelaVigente(2031)).toBe(T);
    expect(tabelaVigente(1990)).toBe(T);
    expect(tabelaVigente().ano).toBeGreaterThanOrEqual(2026);
  });
});

// Valores esperados calculados à mão a partir das tabelas publicadas.
// A conta de cada linha está em docs/regras-legais-2026.md, seção "Casos de referência".
describe('casos de referência de salário líquido em 2026', () => {
  it.each([
    // bruto, INSS, IRRF, líquido
    [162100, 12158, 0, 149942],     // salário mínimo
    [300000, 24860, 0, 275140],
    [500000, 50151, 0, 449849],     // imposto de 312,89 zerado pela redução
    [500001, 50152, 0, 449849],
    [600000, 64151, 38510, 497339],
    [735000, 83051, 88413, 563536], // redução já é zero
    [735001, 83052, 88413, 563536],
    [1000000, 98809, 156955, 744236],
    [847555, 98809, 115032, 633714], // teto do INSS
  ])('bruto %i: INSS %i, IRRF %i, líquido %i', (bruto, inss, irrf, liquido) => {
    const r = calcularSalarioLiquido({ bruto, dependentes: 0, pensao: 0, outrosDescontos: 0 }, T);
    expect(r.inss.total).toBe(inss);
    expect(r.irrf.total).toBe(irrf);
    expect(r.liquido).toBe(liquido);
  });

  it('acima do teto o INSS não cresce', () => {
    expect(calcularInss(5000000, T).total).toBe(98809);
  });
});

// Exemplos publicados pela Receita Federal e pelo Ministério da Gestão (Comunica 566295),
// reproduzidos com a mesma dedução de previdência usada em cada exemplo.
describe('exemplos oficiais de IRRF com a redução da Lei 15.270/2025', () => {
  it.each([
    // rendimento, previdência, imposto pela tabela, redução, imposto final
    [400000, 37341, 11476, 11476, 0],
    [450000, 0, 20039, 20039, 0],
    [500000, 50960, 31289, 31289, 0],
    [500001, 50960, 31289, 31289, 0],
    [525000, 54460, 36914, 27961, 8953],
    [600000, 0, 57429, 17975, 39454],
    [735000, 83860, 88191, 0, 88191],
    [735001, 83860, 88191, 0, 88191],
  ])('rendimento %i, previdência %i: tabela %i, redução %i, final %i', (rendimento, inss, tabela, reducao, total) => {
    const r = calcularIrrf({ rendimento, inss, dependentes: 0, pensao: 0 }, T);
    expect(r.impostoSemReducao).toBe(tabela);
    expect(r.reducao).toBe(reducao);
    expect(r.total).toBe(total);
  });
});

describe('regras de 2026 por verba', () => {
  it('13º: aceita desconto simplificado e a redução do imposto', () => {
    const tresMil = calcularDecimoTerceiro({ salario: 300000, meses: 12, dependentes: 0, mediaAdicionais: 0 }, T);
    expect(tresMil.irrf).toMatchObject({ metodo: 'simplificado', total: 0 });
    expect(tresMil.segundaParcela).toBe(125140); // 3000 − 1500 − 248,60

    const seisMil = calcularDecimoTerceiro({ salario: 600000, meses: 12, dependentes: 0, mediaAdicionais: 0 }, T);
    expect(seisMil.inss.total).toBe(64151);
    expect(seisMil.irrf).toMatchObject({ impostoSemReducao: 56485, reducao: 17975, total: 38510 });
  });

  it('férias com venda de 10 dias: o abono é isento, mas o terço inteiro é tributado', () => {
    const r = calcularFerias(
      { salario: 300000, dias: 20, diasVendidos: 10, adiantar13: false, dependentes: 0, mediaAdicionais: 0, inicio: null },
      T,
    );
    expect(r).toMatchObject({ ferias: 200000, terco: 66667, abono: 100000, tercoAbono: 33333 });
    expect(r.inss.total).toBe(24860); // base 2000 + 666,67 + 333,33 = 3000
    expect(r.irrf.total).toBe(0);
    expect(r.liquido).toBe(375140);
  });
});

// Exemplos do texto "Como calculamos" de /trabalho/decimo-terceiro/ (contas no próprio texto).
describe('exemplos da página do 13º', () => {
  it('R$ 6.000,00, ano inteiro, sem dependentes', () => {
    const r = calcularDecimoTerceiro({ salario: 600000, meses: 12, dependentes: 0, mediaAdicionais: 0 }, T);
    expect(r.primeiraParcela).toBe(300000);
    expect(r.inss.total).toBe(64151);
    expect(r.irrf.impostoSemReducao).toBe(56485);
    expect(r.irrf.reducao).toBe(17975);
    expect(r.irrf.total).toBe(38510);
    expect(r.segundaParcela).toBe(197339);
    expect(r.liquidoTotal).toBe(497339);
  });

  it('R$ 3.000,00, 6 meses', () => {
    const r = calcularDecimoTerceiro({ salario: 300000, meses: 6, dependentes: 0, mediaAdicionais: 0 }, T);
    expect(r.bruto).toBe(150000);
    expect(r.primeiraParcela).toBe(75000);
    expect(r.inss.total).toBe(11250);
    expect(r.irrf.total).toBe(0);
    expect(r.segundaParcela).toBe(63750);
    expect(r.liquidoTotal).toBe(138750);
  });
});

// Exemplo do texto "Como calculamos" de /trabalho/ferias/.
describe('exemplo da página de férias', () => {
  it('R$ 3.000,00, 20 dias de descanso e 10 vendidos, sem dependentes', () => {
    const r = calcularFerias(
      { salario: 300000, dias: 20, diasVendidos: 10, adiantar13: false, dependentes: 0, mediaAdicionais: 0, inicio: null },
      T,
    );
    expect(r.ferias).toBe(200000);
    expect(r.terco).toBe(66667);
    expect(r.abono).toBe(100000);
    expect(r.tercoAbono).toBe(33333);
    expect(r.inss.total).toBe(24860);
    expect(r.irrf.metodo).toBe('simplificado');
    expect(r.irrf.base).toBe(239280);
    expect(r.irrf.total).toBe(0);
    expect(r.liquido).toBe(375140);
  });
});

// Exemplo do texto "Como calculamos" de /trabalho/rescisao/.
describe('exemplo da página de rescisão', () => {
  it('sem justa causa, aviso indenizado, R$ 3.000,00, de 01/03/2024 a 15/03/2026', () => {
    const r = calcularRescisao(
      {
        salario: 300000,
        admissao: '2024-03-01',
        desligamento: '2026-03-15',
        motivo: 'semJustaCausa',
        aviso: 'indenizado',
        feriasVencidas: false,
        saldoFgts: 600000,
        dependentes: 0,
      },
      T,
    );
    const valor = (chave: string) => r.verbas.find((v) => v.chave === chave)?.valor;
    expect(r.diasAviso).toBe(36);
    expect(r.fimProjetado).toBe('2026-04-20');
    expect(valor('saldoSalario')).toBe(150000);
    expect(valor('avisoIndenizado')).toBe(360000);
    expect(valor('decimoTerceiro')).toBe(100000);
    expect(valor('feriasProporcionais')).toBe(50000);
    expect(valor('tercoFeriasProporcionais')).toBe(16667);
    expect(valor('inssSaldo')).toBe(-11250);
    expect(valor('inssDecimo')).toBe(-7500);
    expect(r.liquido).toBe(657917);
    expect(r.fgts).toEqual({ saldo: 600000, estimado: false, multa: 240000, saque: 840000 });
    expect(r.seguroDesemprego).toBe(true);
  });
});
