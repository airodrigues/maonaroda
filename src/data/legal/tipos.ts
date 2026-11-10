import type { Centavos } from '../../lib/calc/dinheiro';

/** De onde veio um valor legal e quando foi conferido (AAAA-MM-DD). */
export interface Fonte { nome: string; url: string; conferidoEm: string }

export interface FaixaInss { ate: Centavos; aliquota: number }

/** `ate: null` marca a última faixa, sem limite superior. */
export interface FaixaIrrf { ate: Centavos | null; aliquota: number; deducao: Centavos }

/** Redução do imposto mensal para rendas até `limiteReducao`. */
export interface ReducaoIrrf {
  limiteIsencao: Centavos;
  limiteReducao: Centavos;
  reducaoMaxima: Centavos;
  constante: Centavos;
  fator: number;
}

export type Verba =
  | 'saldoSalario'
  | 'avisoIndenizado'
  | 'decimoTerceiro'
  | 'feriasIndenizadas'
  | 'feriasGozadas'
  | 'abonoPecuniario'
  | 'tercoAbonoPecuniario';

export interface TabelaLegal {
  ano: number;
  salarioMinimo: Centavos;
  /** A última faixa termina no teto de contribuição. */
  inss: { faixas: FaixaInss[]; fonte: Fonte };
  irrf: {
    faixas: FaixaIrrf[];
    deducaoDependente: Centavos;
    descontoSimplificado: Centavos;
    reducao: ReducaoIrrf | null;
    fonte: Fonte;
  };
  regrasVerba: Record<'decimoTerceiro' | 'ferias', { permiteSimplificado: boolean; aplicaReducao: boolean }>;
  incidencias: Record<Verba, { inss: boolean; irrf: boolean }>;
  fgts: { aliquota: number; multaSemJustaCausa: number; multaAcordo: number; saqueAcordo: number };
  fontes: Fonte[];
}
