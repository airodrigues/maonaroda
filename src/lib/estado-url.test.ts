import { it, expect } from 'vitest';
import { lerEstado, montarBusca } from './estado-url';

const E = { bruto: { tipo: 'moeda' }, dependentes: { tipo: 'inteiro', min: 0, max: 20 }, inicio: { tipo: 'data' },
  motivo: { tipo: 'opcao', opcoes: ['a', 'b'] }, vender: { tipo: 'booleano' } } as const;

it('lê valores válidos', () =>
  expect(lerEstado('?bruto=5000.50&dependentes=2&inicio=2026-03-01&motivo=b&vender=1', E))
    .toEqual({ bruto: 500050, dependentes: 2, inicio: '2026-03-01', motivo: 'b', vender: true }));
it.each(['?bruto=1e30', '?bruto=abc', '?bruto=-5', '?bruto=99999999999', '?dependentes=-3', '?dependentes=2.5',
  '?dependentes=21', '?inicio=2026-02-30', '?motivo=z', '?desconhecido=1', '', '?bruto='])('ignora %s', (b) =>
  expect(lerEstado(b, E)).toEqual({}));
it('mantém os válidos e descarta os inválidos', () =>
  expect(lerEstado('?bruto=3000&dependentes=abc', E)).toEqual({ bruto: 300000 }));
it('monta e relê', () => {
  const busca = montarBusca({ bruto: 500050, dependentes: 0, inicio: null, vender: false, motivo: 'a' }, E);
  expect(busca).toBe('?bruto=5000.50&dependentes=0&motivo=a');
  expect(lerEstado(busca, E)).toEqual({ bruto: 500050, dependentes: 0, motivo: 'a' });
});
it('sem nada para guardar devolve texto vazio', () => expect(montarBusca({ bruto: null }, E)).toBe(''));
it('não aceita nomes herdados de Object como parâmetro', () =>
  expect(lerEstado('?constructor=1&__proto__=1&toString=1', E)).toEqual({}));
