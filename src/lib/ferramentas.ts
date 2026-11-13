import { getCollection, type CollectionEntry } from 'astro:content';
import type { AssuntoSlug } from '../data/assuntos';
import type { ItemBusca } from './busca';

export type EntradaFerramenta = CollectionEntry<'ferramentas'>;

/** Dados de uma ferramenta, já achatados, mais a entrada original (para renderizar o corpo). */
export type Ferramenta = EntradaFerramenta['data'] & { entrada: EntradaFerramenta };

export async function listarFerramentas(): Promise<Ferramenta[]> {
  const entradas = await getCollection('ferramentas');
  return entradas.map((entrada) => ({ ...entrada.data, entrada })).sort((a, b) => a.ordem - b.ordem);
}

export async function publicadas(): Promise<Ferramenta[]> {
  return (await listarFerramentas()).filter((f) => f.publicada);
}

export async function doAssunto(slug: AssuntoSlug): Promise<Ferramenta[]> {
  return (await listarFerramentas()).filter((f) => f.assunto === slug);
}

export async function ferramentaPorSlug(slug: string): Promise<Ferramenta> {
  const achada = (await listarFerramentas()).find((f) => f.slug === slug);
  if (!achada) throw new Error(`Ferramenta sem arquivo de conteúdo: ${slug}`);
  return achada;
}

/** Outras ferramentas publicadas do mesmo assunto. */
export async function relacionadas(ferramenta: Ferramenta, n = 3): Promise<Ferramenta[]> {
  return (await publicadas())
    .filter((f) => f.assunto === ferramenta.assunto && f.slug !== ferramenta.slug)
    .slice(0, n);
}

export function urlFerramenta(f: Pick<Ferramenta, 'assunto' | 'slug'>): string {
  return `/${f.assunto}/${f.slug}/`;
}

/** A ferramenta como item do índice de busca. */
export function itemBusca(f: Ferramenta): ItemBusca {
  return { titulo: f.titulo, descricao: f.descricao, url: urlFerramenta(f), assunto: f.assunto, palavras: f.palavrasChave };
}

/** Ferramentas publicadas marcadas como destaque ("Mais usadas"). */
export async function destaques(): Promise<Ferramenta[]> {
  return (await publicadas()).filter((f) => f.destaque);
}
