import { TABELA_2026 } from './2026';
import type { TabelaLegal } from './tipos';

export type { Fonte, TabelaLegal, Verba } from './tipos';

/** Uma tabela por ano. Para virar o ano: criar `<ano>.ts` e registrar aqui. */
export const TABELAS: Record<number, TabelaLegal> = {
  2026: TABELA_2026,
};

/**
 * Tabela que vale no ano pedido (padrão: ano atual). Se ainda não há tabela
 * daquele ano, usa a mais recente anterior; antes da primeira, usa a primeira.
 */
export function tabelaVigente(ano: number = new Date().getFullYear()): TabelaLegal {
  const anos = Object.keys(TABELAS).map(Number).sort((a, b) => a - b);
  const escolhido = anos.filter((a) => a <= ano).at(-1) ?? anos[0];
  const tabela = escolhido === undefined ? undefined : TABELAS[escolhido];
  if (!tabela) throw new Error('Nenhuma tabela legal cadastrada.');
  return tabela;
}
