import { it, expect } from 'vitest';
import { TABELA_TESTE as T } from './__fixtures__/tabela-teste';
import { calcularRescisao, validarRescisao, type EntradaRescisao, type ResultadoRescisao } from './rescisao';

const base: EntradaRescisao = { salario: 300000, admissao: '2024-03-01', desligamento: '2026-03-15', motivo: 'semJustaCausa', aviso: 'indenizado', feriasVencidas: false, saldoFgts: 600000, dependentes: 0 };
const verba = (r: ResultadoRescisao, chave: string) => r.verbas.find((v) => v.chave === chave)!;

it('sem justa causa, aviso indenizado', () => {
  const r = calcularRescisao(base, T);
  expect(r.diasAviso).toBe(36);
  expect(r.fimProjetado).toBe('2026-04-20');
  expect(verba(r, 'saldoSalario').valor).toBe(150000);
  expect(verba(r, 'avisoIndenizado').valor).toBe(360000);
  expect(verba(r, 'decimoTerceiro').valor).toBe(100000);
  expect(verba(r, 'feriasProporcionais').valor).toBe(50000);
  expect(verba(r, 'tercoFeriasProporcionais').valor).toBe(16667);
  expect(verba(r, 'inssSaldo').valor).toBe(-11382);
  expect(verba(r, 'inssDecimo').valor).toBe(-7500);
  expect(r).toMatchObject({ bruto: 676667, descontos: 18882, liquido: 657785, seguroDesemprego: true });
  expect(r.fgts).toEqual({ saldo: 600000, estimado: false, multa: 240000, saque: 840000 });
});
it('pedido de demissão, aviso trabalhado', () => {
  const r = calcularRescisao({ ...base, motivo: 'pedidoDemissao', aviso: 'trabalhado' }, T);
  expect(verba(r, 'avisoIndenizado').aplicavel).toBe(false);
  expect(verba(r, 'decimoTerceiro').valor).toBe(75000);
  expect(verba(r, 'feriasProporcionais').valor).toBe(25000);
  expect(verba(r, 'tercoFeriasProporcionais').valor).toBe(8333);
  expect(r.liquido).toBe(241326);
  expect(r.fgts).toMatchObject({ multa: 0, saque: 0 });
  expect(r.seguroDesemprego).toBe(false);
});
it('pedido de demissão com aviso não cumprido: desconto e líquido nunca negativo', () => {
  const r = calcularRescisao({ ...base, motivo: 'pedidoDemissao', aviso: 'naoCumprido' }, T);
  expect(verba(r, 'descontoAviso').valor).toBe(-300000);
  expect(r.liquido).toBe(0);
  expect(r.descontosExcedemBruto).toBe(true);
});
it('acordo: metade do aviso, multa de 20%, saque de 80%', () => {
  const r = calcularRescisao({ ...base, motivo: 'acordo' }, T);
  expect(verba(r, 'avisoIndenizado').valor).toBe(180000);
  expect(r.fgts).toMatchObject({ multa: 120000, saque: 600000 }); // 480000 + 120000
  expect(r.seguroDesemprego).toBe(false);
});
it('justa causa: só saldo e férias vencidas', () => {
  const r = calcularRescisao({ ...base, motivo: 'justaCausa', aviso: 'trabalhado', feriasVencidas: true }, T);
  expect(verba(r, 'decimoTerceiro').aplicavel).toBe(false);
  expect(verba(r, 'feriasProporcionais').aplicavel).toBe(false);
  expect(verba(r, 'feriasVencidas').valor).toBe(300000);
  expect(verba(r, 'tercoFeriasVencidas').valor).toBe(100000);
  expect(r.verbas.filter((v) => !v.aplicavel).every((v) => v.valor === 0 && !!v.explicacao)).toBe(true);
});
it('fim de experiência: sem aviso nem multa, saque total', () => {
  const r = calcularRescisao({ ...base, admissao: '2026-01-05', desligamento: '2026-04-04', motivo: 'fimExperiencia', aviso: 'trabalhado' }, T);
  expect(verba(r, 'avisoIndenizado').aplicavel).toBe(false);
  expect(r.fgts.multa).toBe(0);
  expect(r.fgts.saque).toBe(r.fgts.saldo);
});
it('FGTS não informado é estimado', () => {
  const r = calcularRescisao({ ...base, saldoFgts: null }, T);
  expect(r.fgts).toMatchObject({ saldo: 576000, estimado: true }); // 240,00 × 24 meses
});
it('bordas de data', () => {
  const r = calcularRescisao({ ...base, admissao: '2026-03-10', desligamento: '2026-03-20', aviso: 'trabalhado', saldoFgts: null }, T);
  expect(verba(r, 'saldoSalario').valor).toBe(110000);       // 10 a 20 de março → 11/30
  expect(verba(r, 'decimoTerceiro').valor).toBe(0);
  expect(r.diasAviso).toBe(30);
  const dia31 = calcularRescisao({ ...base, desligamento: '2026-03-31', aviso: 'trabalhado' }, T);
  expect(verba(dia31, 'saldoSalario').valor).toBe(300000);   // limitado a 30/30
});
it('desligamento em 29 de fevereiro projeta o aviso sem data inválida', () => {
  const r = calcularRescisao({ ...base, admissao: '2023-02-01', desligamento: '2024-02-29' }, T);
  expect(r.diasAviso).toBe(33);
  expect(r.fimProjetado).toBe('2024-04-02');
  expect(verba(r, 'saldoSalario').valor).toBe(300000);       // fevereiro inteiro: mês fechado, 30/30
});
it('aviso prévio limitado a 90 dias', () =>
  expect(calcularRescisao({ ...base, admissao: '1995-01-01' }, T).diasAviso).toBe(90));
it('valida', () => {
  const campos = (e: Partial<EntradaRescisao>) => validarRescisao({ ...base, ...e }).map((x) => x.campo);
  expect(campos({})).toEqual([]);
  expect(campos({ desligamento: '2024-02-01' })).toContain('desligamento'); // antes da admissão
  expect(campos({ admissao: '2026-02-30' })).toContain('admissao');
  expect(campos({ motivo: 'justaCausa', aviso: 'indenizado' })).toContain('aviso');
  expect(campos({ motivo: 'semJustaCausa', aviso: 'naoCumprido' })).toContain('aviso');
});
it('aviso indenizado que entra no ano seguinte paga o 13º dos dois anos', () => {
  // 20 anos de casa: aviso de 30 + 3 × 20 = 90 dias; 10/11/2026 + 90 = 08/02/2027.
  const r = calcularRescisao({ ...base, admissao: '2006-01-02', desligamento: '2026-11-10' }, T);
  expect(r.fimProjetado).toBe('2027-02-08');
  expect(verba(r, 'decimoTerceiro')).toMatchObject({ rotulo: '13º salário de 2026', valor: 300000 }); // 12/12
  expect(verba(r, 'decimoTerceiroSeguinte')).toMatchObject({ rotulo: '13º proporcional de 2027', valor: 25000 }); // jan. → 1/12
  expect(r.bruto).toBe(
    r.verbas.filter((v) => v.valor > 0).reduce((s, v) => s + v.valor, 0),
  );
});
it('sem virada de ano não há linha de 13º do ano seguinte', () => {
  const r = calcularRescisao(base, T);
  expect(r.verbas.find((v) => v.chave === 'decimoTerceiroSeguinte')).toBeUndefined();
  expect(verba(r, 'decimoTerceiro').rotulo).toBe('13º proporcional');
});

// Decisões do dono do site em 13/11/2026 (docs/regras-legais-2026.md, seção 3).
it('saída no último dia de fevereiro, com o mês inteiro trabalhado, é mês fechado', () => {
  const pedido = { ...base, motivo: 'pedidoDemissao', aviso: 'trabalhado' } as const;
  expect(verba(calcularRescisao({ ...pedido, desligamento: '2026-02-28' }, T), 'saldoSalario').valor).toBe(300000);
  expect(verba(calcularRescisao({ ...pedido, desligamento: '2026-02-27' }, T), 'saldoSalario').valor).toBe(270000);
  // Admitido no meio do mês: o mês não foi inteiro, conta os dias (10 a 28 = 19).
  expect(
    verba(calcularRescisao({ ...pedido, admissao: '2026-02-10', desligamento: '2026-02-28' }, T), 'saldoSalario').valor,
  ).toBe(190000);
});
it('aviso trabalhado: até 30 dias trabalhando, os dias além disso são indenizados', () => {
  // 2 anos: aviso de 36 dias = 30 trabalhados + 6 indenizados.
  const r = calcularRescisao({ ...base, aviso: 'trabalhado' }, T);
  expect(r.diasAviso).toBe(36);
  expect(r.diasAvisoIndenizado).toBe(6);
  expect(verba(r, 'avisoIndenizado')).toMatchObject({ aplicavel: true, valor: 60000 });
  expect(r.fimProjetado).toBe('2026-03-21');
  const acordo = calcularRescisao({ ...base, motivo: 'acordo', aviso: 'trabalhado' }, T);
  expect(verba(acordo, 'avisoIndenizado').valor).toBe(30000); // metade no acordo
  const pedido = calcularRescisao({ ...base, motivo: 'pedidoDemissao', aviso: 'trabalhado' }, T);
  expect(verba(pedido, 'avisoIndenizado').aplicavel).toBe(false);
  expect(pedido.diasAvisoIndenizado).toBe(0);
  // Menos de um ano de casa: aviso de 30 dias, nada a indenizar.
  const curto = calcularRescisao({ ...base, admissao: '2025-06-01', aviso: 'trabalhado' }, T);
  expect(verba(curto, 'avisoIndenizado').aplicavel).toBe(false);
  expect(curto.fimProjetado).toBe('2026-03-15');
});
it('aviso indenizado inteiro informa os dias indenizados', () => {
  expect(calcularRescisao(base, T).diasAvisoIndenizado).toBe(36);
});
