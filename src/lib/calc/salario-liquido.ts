import type { TabelaLegal } from '../../data/legal/tipos';
import type { Centavos } from './dinheiro';
import { calcularInss, type ResultadoInss } from './inss';
import { calcularIrrf, type ResultadoIrrf } from './irrf';
import { validarDependentes, type ErroCampo } from './validacao';

export interface EntradaSalario { bruto: Centavos; dependentes: number; pensao: Centavos; outrosDescontos: Centavos }

export interface ResultadoSalario {
  bruto: Centavos;
  inss: ResultadoInss;
  irrf: ResultadoIrrf;
  pensao: Centavos;
  outrosDescontos: Centavos;
  totalDescontos: Centavos;
  liquido: Centavos;
  /** Os descontos informados passam do bruto; o líquido é mostrado como zero, com aviso. */
  descontosExcedemBruto: boolean;
}

export function validarSalario(e: EntradaSalario): ErroCampo[] {
  return validarDependentes(e.dependentes);
}

export function calcularSalarioLiquido(e: EntradaSalario, tabela: TabelaLegal): ResultadoSalario {
  const inss = calcularInss(e.bruto, tabela);
  const irrf = calcularIrrf({ rendimento: e.bruto, inss: inss.total, dependentes: e.dependentes, pensao: e.pensao }, tabela);
  const totalDescontos = inss.total + irrf.total + e.pensao + e.outrosDescontos;
  return {
    bruto: e.bruto,
    inss,
    irrf,
    pensao: e.pensao,
    outrosDescontos: e.outrosDescontos,
    totalDescontos,
    liquido: Math.max(0, e.bruto - totalDescontos),
    descontosExcedemBruto: totalDescontos > e.bruto,
  };
}
