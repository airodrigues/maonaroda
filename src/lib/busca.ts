import type { AssuntoSlug } from '../data/assuntos';

/** Uma ferramenta no índice de busca (/busca.json). */
export interface ItemBusca {
  titulo: string;
  descricao: string;
  url: string;
  assunto: AssuntoSlug;
  palavras: string[];
}

/** Minúsculas, sem acentos, espaços colapsados: "  Rescisão  TRABALHISTA " vira "rescisao trabalhista". */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Todas as palavras da consulta precisam aparecer (como trecho) no título, na descrição ou
 * nas palavras-chave. Quem casa mais palavras no título vem primeiro; no empate, vale a ordem original.
 */
export function buscar(consulta: string, itens: ItemBusca[], limite = 6): ItemBusca[] {
  const termos = normalizar(consulta).split(' ').filter(Boolean);
  if (termos.length === 0) return [];

  return itens
    .map((item, ordem) => {
      const titulo = normalizar(item.titulo);
      const resto = normalizar([item.descricao, ...item.palavras].join(' '));
      const casa = termos.every((t) => titulo.includes(t) || resto.includes(t));
      const noTitulo = termos.filter((t) => titulo.includes(t)).length;
      return { item, ordem, casa, noTitulo };
    })
    .filter((r) => r.casa)
    .sort((a, b) => b.noTitulo - a.noTitulo || a.ordem - b.ordem)
    .slice(0, limite)
    .map((r) => r.item);
}
