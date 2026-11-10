import { it, expect } from 'vitest';
import { dataValida, somarDias, diasEntre, formatarData } from './datas';

it('datas', () => {
  expect(dataValida('2024-02-29')).toBe(true);
  expect(dataValida('2026-02-29')).toBe(false);
  expect(dataValida('abc')).toBe(false);
  expect(somarDias('2026-03-15', 36)).toBe('2026-04-20');
  expect(somarDias('2026-03-01', -2)).toBe('2026-02-27');
  expect(diasEntre('2026-03-01', '2026-03-15')).toBe(14);
  expect(formatarData('2026-03-15')).toBe('15/03/2026');
});
