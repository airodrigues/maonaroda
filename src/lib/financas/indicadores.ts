import { iniciais } from '../indices.js';
export type Referencia = { taxa: number; fonte: string; atualizado: string };
export type Serie = { nome: string; unidade: string; valores: Record<string, Referencia> };
export type Indices = Record<'selic' | 'cdi' | 'poupanca' | 'ipca' | 'igpm', Serie>;
export const base = iniciais as Indices;
export function periodos(serie: Serie) {
  return Object.keys(serie.valores).sort().reverse();
}
export function recente(serie: Serie) {
  const periodo = periodos(serie)[0]!;
  return { periodo, ...serie.valores[periodo]! };
}
export function dataBR(data: string) {
  return data.split('-').reverse().join('/');
}
export async function carregar(): Promise<Indices> {
  const resposta = await fetch('/financas/indices.json', { cache: 'no-store' });
  if (!resposta.ok) throw new Error('Falha ao ler índices');
  return resposta.json();
}
