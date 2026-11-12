import { describe, it, expect } from 'vitest';
import { arredondar, porcentagem, proporcional, parseMoeda, formatarMoeda, formatarPercentual, excedeMaximo, VALOR_MAXIMO } from './dinheiro';

describe('dinheiro', () => {
  it('arredonda metade para cima', () => {
    expect(arredondar(11292.12)).toBe(11292);
    expect(arredondar(0.5)).toBe(1);
    expect(arredondar(99.4999)).toBe(99);
  });
  it('porcentagem e proporcional', () => {
    expect(porcentagem(125468, 0.09)).toBe(11292);
    expect(proporcional(100000, 1, 3)).toBe(33333);
    expect(proporcional(50000, 1, 3)).toBe(16667);
  });
  it.each([
    ['5000', 500000], ['5.000', 500000], ['5.000,50', 500050], ['5000,5', 500050],
    ['5000.5', 500050], ['5000.50', 500050], ['R$ 5.000,00', 500000], [' 1.234.567,89 ', 123456789],
    ['5,5', 550], ['0', 0],
  ])('parseMoeda(%s) = %i', (texto, esperado) => expect(parseMoeda(texto)).toBe(esperado));
  it.each(['', '   ', 'abc', '-50', '1e30', '5,00,0', 'R$'])('parseMoeda(%s) = null', (t) =>
    expect(parseMoeda(t)).toBeNull());
  it('rejeita acima do máximo', () => {
    expect(parseMoeda('10.000.000,00')).toBe(VALOR_MAXIMO);
    expect(parseMoeda('10.000.000,01')).toBeNull();
  });
  it('formata', () => {
    expect(formatarMoeda(500050)).toBe('R$ 5.000,50');
    expect(formatarMoeda(0)).toBe('R$ 0,00');
    expect(formatarPercentual(0.10376)).toBe('10,4%');
  });
});

describe('excedeMaximo', () => {
  it('distingue valor grande demais de texto inválido', () => {
    expect(excedeMaximo('99999999999')).toBe(true);
    expect(excedeMaximo('10.000.000,01')).toBe(true);
    expect(excedeMaximo('99999999999999999999999999')).toBe(true);
    expect(excedeMaximo('10.000.000,00')).toBe(false);
    expect(excedeMaximo('abc')).toBe(false);
    expect(excedeMaximo('')).toBe(false);
  });
});
