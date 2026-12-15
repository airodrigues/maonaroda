import { it, expect } from 'vitest';
import { preco, limite, custo, retencoes, percentual, link, moeda } from './mei';
import { pix, crc } from './pix';
it('margem sobre venda, ponto de equilíbrio e divisor', () => {
  expect(preco(7000, 10, 20)).toEqual({ venda: 10000, minimo: 7778, taxas: 1000, lucro: 2000 });
  expect(preco(100, 60, 40)).toBeNull();
  expect(percentual('2,7500')).toBe(2.75);
  expect(percentual('101')).toBeNull();
  expect(moeda('0,009')).toBeNull();
});
it('limite proporcional e alertas', () => {
  expect(limite(false, 12, 8100000)).toMatchObject({ saldo: 0, retroativo: false });
  expect(limite(false, 1, 810000).retroativo).toBe(false);
  expect(limite(false, 1, 810001).retroativo).toBe(true);
  expect(limite(true, 12, 0).teto).toBe(25160000);
  expect(limite(true, 2, 0).teto).toBe(4193334);
});
it('custo anual inclui um único salário de férias e o terço', () => {
  expect(custo(180000, 10000)).toMatchObject({ mensal: 209800, anual: 2784000, media: 232000, terco: 60000 });
});
it('retenções por base, centavo e saldo negativo', () => {
  expect(
    retencoes(10000, [
      { base: 5000, taxa: 2 },
      { base: 1010, taxa: 5 },
    ]),
  ).toEqual({ valores: [100, 51], total: 151, liquido: 9849 });
  expect(
    retencoes(100, [
      { base: 100, taxa: 90 },
      { base: 100, taxa: 11 },
    ]),
  ).toBeNull();
});
it('telefone e mensagem', () => {
  expect(link('55', '+55 (11) 91234-5678', 'Olá & +')).toBe(
    'https://wa.me/5511912345678?text=Ol%C3%A1%20%26%20%2B',
  );
  expect(link('55', '123', '')).toBe('');
});
it('CRC de referência e campos Pix', () => {
  expect(crc('123456789')).toBe('29B1');
  const codigo = pix('email', 'teste@example.org', 'José', 'São Paulo', 1234, 'Café');
  expect(codigo).toContain('540512.345802BR5904JOSE6009SAO PAULO62070503***6304');
  expect(codigo).toContain('0204CAFE');
  expect(codigo.slice(-4)).toBe(crc(codigo.slice(0, -4)));
  expect(() => pix('cpf', '11111111111', 'Ana', 'Rio', 0, '')).toThrow();
  expect(() => pix('email', 'teste@example.org', 'Ana', 'Rio', 0, 'A'.repeat(72))).toThrow();
});
