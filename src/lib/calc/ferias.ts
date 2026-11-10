import type { TabelaLegal } from '../../data/legal/tipos';
import { dataValida, somarDias } from './datas';
import { arredondar, proporcional, type Centavos } from './dinheiro';
import { calcularInss, type ResultadoInss } from './inss';
import { calcularIrrf, type ResultadoIrrf } from './irrf';
import { validarDependentes, type ErroCampo } from './validacao';

export interface EntradaFerias {
  salario: Centavos;
  /** Dias de descanso. */
  dias: number;
  /** Dias vendidos (abono pecuniário). */
  diasVendidos: number;
  adiantar13: boolean;
  dependentes: number;
  mediaAdicionais: Centavos;
  /** Primeiro dia das férias (ISO), se a pessoa informou. */
  inicio: string | null;
}

export interface ResultadoFerias {
  ferias: Centavos;
  terco: Centavos;
  abono: Centavos;
  tercoAbono: Centavos;
  adiantamento13: Centavos;
  inss: ResultadoInss;
  irrf: ResultadoIrrf;
  liquido: Centavos;
  /** Data limite do pagamento: 2 dias antes do início. */
  pagarAte: string | null;
}

const MIN_DIAS = 5;
const MAX_DIAS = 30;
const MAX_VENDIDOS = 10;

export function validarFerias(e: EntradaFerias): ErroCampo[] {
  const erros: ErroCampo[] = [];
  if (!Number.isInteger(e.dias) || e.dias < MIN_DIAS || e.dias > MAX_DIAS) {
    erros.push({ campo: 'dias', mensagem: `As férias vão de ${MIN_DIAS} a ${MAX_DIAS} dias.` });
  }
  if (!Number.isInteger(e.diasVendidos) || e.diasVendidos < 0 || e.diasVendidos > MAX_VENDIDOS) {
    erros.push({ campo: 'diasVendidos', mensagem: `Dá para vender no máximo ${MAX_VENDIDOS} dias.` });
  } else if (e.dias + e.diasVendidos > MAX_DIAS) {
    erros.push({ campo: 'diasVendidos', mensagem: `Dias de descanso e dias vendidos somam no máximo ${MAX_DIAS}.` });
  }
  if (e.inicio !== null && !dataValida(e.inicio)) {
    erros.push({ campo: 'inicio', mensagem: 'Essa data não existe. Confira o dia e o mês.' });
  }
  return [...erros, ...validarDependentes(e.dependentes)];
}

export function calcularFerias(e: EntradaFerias, tabela: TabelaLegal): ResultadoFerias {
  const mensal = e.salario + e.mediaAdicionais;
  const ferias = proporcional(mensal, e.dias, 30);
  const terco = proporcional(ferias, 1, 3);
  const abono = proporcional(mensal, e.diasVendidos, 30);
  const tercoAbono = proporcional(abono, 1, 3);
  const adiantamento13 = e.adiantar13 ? arredondar(e.salario / 2) : 0;

  const { feriasGozadas, abonoPecuniario, tercoAbonoPecuniario } = tabela.incidencias;
  const baseDe = (tributo: 'inss' | 'irrf') =>
    (feriasGozadas[tributo] ? ferias + terco : 0) +
    (abonoPecuniario[tributo] ? abono : 0) +
    (tercoAbonoPecuniario[tributo] ? tercoAbono : 0);

  const inss = calcularInss(baseDe('inss'), tabela);
  const irrf = calcularIrrf(
    { rendimento: baseDe('irrf'), inss: inss.total, dependentes: e.dependentes, pensao: 0, ...tabela.regrasVerba.ferias },
    tabela,
  );

  return {
    ferias,
    terco,
    abono,
    tercoAbono,
    adiantamento13,
    inss,
    irrf,
    liquido: ferias + terco + abono + tercoAbono + adiantamento13 - inss.total - irrf.total,
    pagarAte: e.inicio !== null && dataValida(e.inicio) ? somarDias(e.inicio, -2) : null,
  };
}
