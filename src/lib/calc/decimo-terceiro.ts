import type { TabelaLegal } from '../../data/legal/tipos';
import { arredondar, proporcional, type Centavos } from './dinheiro';
import { calcularInss, type ResultadoInss } from './inss';
import { calcularIrrf, type ResultadoIrrf } from './irrf';
import { validarDependentes, type ErroCampo } from './validacao';

export interface EntradaDecimo { salario: Centavos; meses: number; dependentes: number; mediaAdicionais: Centavos }

export interface ResultadoDecimo {
  bruto: Centavos;
  primeiraParcela: Centavos;
  inss: ResultadoInss;
  irrf: ResultadoIrrf;
  segundaParcela: Centavos;
  liquidoTotal: Centavos;
}

export function validarDecimo(e: EntradaDecimo): ErroCampo[] {
  const erros = validarDependentes(e.dependentes);
  if (!Number.isInteger(e.meses) || e.meses < 1 || e.meses > 12) {
    erros.unshift({ campo: 'meses', mensagem: 'Informe de 1 a 12 meses trabalhados no ano.' });
  }
  return erros;
}

/**
 * A primeira parcela é metade do bruto, sem descontos. INSS e IRRF incidem sobre
 * o 13º inteiro e saem todos da segunda parcela.
 */
export function calcularDecimoTerceiro(e: EntradaDecimo, tabela: TabelaLegal): ResultadoDecimo {
  const bruto = proporcional(e.salario + e.mediaAdicionais, e.meses, 12);
  const primeiraParcela = arredondar(bruto / 2);
  const inss = calcularInss(bruto, tabela);
  const irrf = calcularIrrf(
    { rendimento: bruto, inss: inss.total, dependentes: e.dependentes, pensao: 0, ...tabela.regrasVerba.decimoTerceiro },
    tabela,
  );
  const segundaParcela = bruto - primeiraParcela - inss.total - irrf.total;
  return { bruto, primeiraParcela, inss, irrf, segundaParcela, liquidoTotal: primeiraParcela + segundaParcela };
}
