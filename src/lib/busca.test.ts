import { it, expect } from 'vitest';
import { buscar, normalizar, type ItemBusca } from './busca';

const itens = [
  { titulo: 'Salário líquido', descricao: 'Quanto cai na conta', url: '/a/', assunto: 'trabalho', palavras: ['inss', 'irrf', 'holerite'] },
  { titulo: 'Rescisão', descricao: 'Demissão e FGTS', url: '/b/', assunto: 'trabalho', palavras: ['demissao', 'acerto'] },
  { titulo: 'Décimo terceiro', descricao: '13º salário', url: '/c/', assunto: 'trabalho', palavras: ['13', 'gratificacao'] },
] as ItemBusca[];

it('normaliza', () => expect(normalizar('  Rescisão  TRABALHISTA ')).toBe('rescisao trabalhista'));

it('busca sem acento, por palavra-chave e por várias palavras', () => {
  expect(buscar('rescisao', itens)[0]?.url).toBe('/b/');
  expect(buscar('HOLERITE', itens)[0]?.url).toBe('/a/');
  expect(buscar('salario decimo', itens).map((i) => i.url)).toEqual(['/c/']);
  expect(buscar('salario', itens)[0]?.url).toBe('/a/'); // título antes de descrição
  expect(buscar('', itens)).toEqual([]);
  expect(buscar('xyz', itens)).toEqual([]);
});

it('casa começo de palavra e respeita o limite', () => {
  expect(buscar('resc', itens)[0]?.url).toBe('/b/');
  expect(buscar('a', itens, 2)).toHaveLength(2);
});
