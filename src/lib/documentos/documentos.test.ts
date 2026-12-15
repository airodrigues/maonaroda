import { it, expect } from 'vitest';
import { validar, gerar, formatar, lerChave } from './documentos';
import { lerOfx, csv } from './ofx';

const exemplos = {
  AC: '0100482300112',
  AL: '240000048',
  AP: '030123459',
  AM: '041458710',
  BA: '100000306',
  CE: '060000015',
  DF: '0740132100103',
  ES: '082560676',
  GO: '109876547',
  MA: '120000385',
  MT: '00130000019',
  MS: '282757961',
  MG: '0629566160029',
  PA: '750000023',
  PB: '060000015',
  PR: '1234567850',
  PE: '032141840',
  PI: '193016567',
  RJ: '78527323',
  RN: '200400401',
  RS: '0240440013',
  RO: '00000000625213',
  RR: '240066281',
  SC: '255422385',
  SP: '114814878119',
  SE: '271234563',
  TO: '294020454',
};
const ie = 'inscricao-estadual';
for (const [uf, n] of Object.entries(exemplos))
  it(uf + ' confere exemplo, erro e máscara', () => {
    expect(validar(ie, n, uf)).toBe(true);
    expect(validar(ie, n.slice(0, -1) + ((Number(n.at(-1)) + 1) % 10), uf)).toBe(false);
    for (const item of gerar(ie, 15, uf)) expect(validar(ie, formatar(ie, item, uf), uf)).toBe(true);
  });
it('formatos adicionais', () => {
  for (const [uf, n] of Object.entries({
    BA: '61234557',
    TO: '29010227836',
    PE: '18100100000049',
    RO: '101625213',
    RN: '2000400400',
    SP: 'P-01100424.3/002',
    MT: '131837800',
  }))
    expect(validar(ie, n, uf), uf).toBe(true);
});
for (const [tipo, n] of [
  ['cpf', '529.982.247-25'],
  ['cnpj', '12.ABC.345/01DE-35'],
  ['cnpj', '04.252.011/0001-10'],
  ['pis-pasep', '120.44568.35-9'],
  ['cnh', '02650306461'],
] as const)
  it(tipo + ' ' + n, () => {
    expect(validar(tipo, n)).toBe(true);
    expect(validar(tipo, n + '!')).toBe(false);
    expect(validar(tipo, '00000000000')).toBe(false);
    const lote = gerar(tipo, 1000, 'SP', n.includes('ABC'));
    expect(new Set(lote).size).toBe(1000);
    expect(lote.every((v) => validar(tipo, formatar(tipo, v)))).toBe(true);
  });
it('chave de acesso', () => {
  expect(lerChave('43171207364617000135550000000120141000120146').modelo).toBe('NF-e');
  expect(lerChave('35261212ABC34501DE35570010000000011000000008').modelo).toBe('CT-e');
  expect(() => lerChave('0'.repeat(44))).toThrow();
});
const mov =
  '<STMTTRN><TRNTYPE>DEBIT<DTPOSTED>20261215120000[-3:BRT]<TRNAMT>-18.51<FITID>01<MEMO>Café</STMTTRN>';
const extrato =
  '<OFX><STMTRS><CURDEF>BRL<BANKACCTFROM><ACCTID>0001</BANKACCTFROM><BANKTRANLIST>' +
  mov +
  mov +
  '</BANKTRANLIST></STMTRS></OFX>';
it('preserva duplicatas, centavos e acentos', () => {
  const [grupo] = lerOfx(extrato);
  expect(grupo?.saidas).toBe(3702);
  expect(grupo?.itens[1]).toMatchObject({ repetido: true, descricao: 'Café', data: '15/12/2026' });
  expect(() => lerOfx(extrato.replace('-18.51', '???'))).toThrow();
  expect(() => lerOfx(extrato.slice(0, -8))).toThrow();
  expect(csv([['=A1', 'a"b']])).toContain('"\'=A1";"a""b"');
});
it('cartão XML', () =>
  expect(
    lerOfx(
      '<OFX><CCSTMTRS><CURDEF>USD</CURDEF><CCACCTFROM><ACCTID>123</ACCTID></CCACCTFROM><BANKTRANLIST><STMTTRN><TRNAMT>0.10</TRNAMT><DTPOSTED>20260301</DTPOSTED><NAME>A &amp; B</NAME></STMTTRN></BANKTRANLIST></CCSTMTRS></OFX>',
    )[0]?.entradas,
  ).toBe(10));
it('MS aceita prefixo 50, CE restringe ao CGF 06 ou 07', () => {
  expect(validar(ie, '500000018', 'MS')).toBe(true);
  expect(validar(ie, '240000048', 'CE')).toBe(false);
});
it('recusa erros de estrutura do extrato', () => {
  expect(() => lerOfx(extrato.replace('<BANKTRANLIST>', ''))).toThrow();
  expect(() => lerOfx(extrato.replace('20261215', '20260230'))).toThrow();
  expect(() => lerOfx(extrato.replace('<MEMO>Café', '<MEMO><![CDATA[Café]]>'))).not.toThrow();
  expect(lerOfx(extrato.replace('<MEMO>Café', '<MEMO><![CDATA[Café]]>'))[0]?.itens[0]?.descricao).toBe(
    'Café',
  );
});
it('separa contas e moedas e reconcilia débitos e créditos', () => {
  const segundo = extrato.replace('0001', '0002').replace('BRL', 'USD').replace('-18.51', '+20.02');
  const grupos = lerOfx(extrato.replace('</OFX>', segundo.slice(5)));
  expect(grupos.map((g) => [g.moeda, g.entradas - g.saidas])).toEqual([
    ['BRL', -3702],
    ['USD', 151],
  ]);
});
it('rejeita quantidade fora do limite e chave com DV alterado', () => {
  expect(() => gerar('cpf', 1001)).toThrow();
  expect(() => gerar('cnpj', 0)).toThrow();
  expect(() => lerChave('35261212ABC34501DE35570010000000011000000009')).toThrow();
});
