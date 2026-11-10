import { it, expect } from 'vitest';
import { dataValida, somarDias, diasEntre, formatarData, anosCompletos, mesesCompletos, avosDecimo, avosFerias } from './datas';

it('datas', () => {
  expect(dataValida('2024-02-29')).toBe(true);
  expect(dataValida('2026-02-29')).toBe(false);
  expect(dataValida('abc')).toBe(false);
  expect(somarDias('2026-03-15', 36)).toBe('2026-04-20');
  expect(somarDias('2026-03-01', -2)).toBe('2026-02-27');
  expect(diasEntre('2026-03-01', '2026-03-15')).toBe(14);
  expect(formatarData('2026-03-15')).toBe('15/03/2026');
});
it('avos e anos', () => {
  expect(anosCompletos('2024-03-01', '2026-03-15')).toBe(2);
  expect(anosCompletos('2024-02-29', '2025-02-28')).toBe(0);
  expect(anosCompletos('2024-02-29', '2025-03-01')).toBe(1);
  expect(avosDecimo('2024-03-01', '2026-04-20')).toBe(4);
  expect(avosDecimo('2024-03-01', '2026-03-15')).toBe(3);
  expect(avosDecimo('2026-03-10', '2026-03-20')).toBe(0);   // 11 dias no mês
  expect(avosDecimo('2026-03-17', '2026-03-31')).toBe(1);   // 15 dias
  expect(avosFerias('2024-03-01', '2026-04-20')).toBe(2);
  expect(avosFerias('2024-03-01', '2026-03-15')).toBe(1);
  expect(avosFerias('2026-03-10', '2026-03-20')).toBe(0);
});
it('meses completos', () => {
  expect(mesesCompletos('2024-03-01', '2026-03-15')).toBe(24);
  expect(mesesCompletos('2026-03-10', '2026-03-20')).toBe(0);
  expect(mesesCompletos('2026-01-20', '2026-03-19')).toBe(1);
});
it('avos de férias em bordas', () => {
  expect(avosFerias('2025-03-01', '2026-02-28')).toBe(12);  // período aquisitivo inteiro
  expect(avosFerias('2024-02-29', '2025-02-28')).toBe(12);  // admissão em 29 de fevereiro
  expect(avosFerias('2025-01-31', '2025-02-28')).toBe(1);   // admissão em dia 31
});
