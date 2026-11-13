import type { TabelaLegal, Verba } from '../../data/legal/tipos';
import { anosCompletos, avosDecimo, avosFerias, dataValida, mesesCompletos, somarDias } from './datas';
import { arredondar, porcentagem, proporcional, type Centavos } from './dinheiro';
import { calcularInss } from './inss';
import { calcularIrrf } from './irrf';
import { validarDependentes, type ErroCampo } from './validacao';

export type Motivo = 'semJustaCausa' | 'pedidoDemissao' | 'acordo' | 'justaCausa' | 'fimExperiencia';
export type Aviso = 'trabalhado' | 'indenizado' | 'naoCumprido';

export interface EntradaRescisao {
  salario: Centavos;
  admissao: string;
  desligamento: string;
  motivo: Motivo;
  aviso: Aviso;
  feriasVencidas: boolean;
  /** Saldo do FGTS informado pela pessoa; null = estimar pelos meses trabalhados. */
  saldoFgts: Centavos | null;
  dependentes: number;
}

/** Linha do demonstrativo. Desconto tem valor negativo. */
export interface LinhaVerba { chave: string; rotulo: string; valor: Centavos; aplicavel: boolean; explicacao?: string }

export interface ResultadoRescisao {
  diasAviso: number;
  /** Dias de aviso pagos como indenização: todos no aviso indenizado; no trabalhado, os que passam de 30. */
  diasAvisoIndenizado: number;
  /** Fim do contrato contando o aviso indenizado; sem ele, o próprio desligamento. */
  fimProjetado: string;
  verbas: LinhaVerba[];
  bruto: Centavos;
  descontos: Centavos;
  liquido: Centavos;
  descontosExcedemBruto: boolean;
  fgts: { saldo: Centavos; estimado: boolean; multa: Centavos; saque: Centavos };
  seguroDesemprego: boolean;
}

interface RegraMotivo {
  /** Fração do aviso prévio indenizado paga pela empresa. */
  avisoIndenizado: number;
  decimo: boolean;
  feriasProporcionais: boolean;
  multaFgts: (t: TabelaLegal) => number;
  saqueFgts: (t: TabelaLegal) => number;
  seguro: boolean;
  /** Trecho usado na frase que explica por que uma verba não vale para este motivo. */
  nome: string;
}

const REGRAS: Record<Motivo, RegraMotivo> = {
  semJustaCausa: { avisoIndenizado: 1, decimo: true, feriasProporcionais: true, multaFgts: (t) => t.fgts.multaSemJustaCausa, saqueFgts: () => 1, seguro: true, nome: 'na demissão sem justa causa' },
  pedidoDemissao: { avisoIndenizado: 0, decimo: true, feriasProporcionais: true, multaFgts: () => 0, saqueFgts: () => 0, seguro: false, nome: 'no pedido de demissão' },
  acordo: { avisoIndenizado: 0.5, decimo: true, feriasProporcionais: true, multaFgts: (t) => t.fgts.multaAcordo, saqueFgts: (t) => t.fgts.saqueAcordo, seguro: false, nome: 'na demissão por acordo' },
  justaCausa: { avisoIndenizado: 0, decimo: false, feriasProporcionais: false, multaFgts: () => 0, saqueFgts: () => 0, seguro: false, nome: 'na demissão por justa causa' },
  fimExperiencia: { avisoIndenizado: 0, decimo: true, feriasProporcionais: true, multaFgts: () => 0, saqueFgts: () => 1, seguro: false, nome: 'no fim do contrato de experiência' },
};

/** Tipos de aviso que fazem sentido em cada motivo. */
export const AVISOS_POR_MOTIVO: Record<Motivo, Aviso[]> = {
  semJustaCausa: ['trabalhado', 'indenizado'],
  acordo: ['trabalhado', 'indenizado'],
  pedidoDemissao: ['trabalhado', 'naoCumprido'],
  justaCausa: ['trabalhado'],
  fimExperiencia: ['trabalhado'],
};

export function validarRescisao(e: EntradaRescisao): ErroCampo[] {
  const erros: ErroCampo[] = [];
  const admissaoOk = dataValida(e.admissao);
  const desligamentoOk = dataValida(e.desligamento);
  if (!admissaoOk) erros.push({ campo: 'admissao', mensagem: 'Essa data não existe. Confira o dia e o mês.' });
  if (!desligamentoOk) erros.push({ campo: 'desligamento', mensagem: 'Essa data não existe. Confira o dia e o mês.' });
  if (admissaoOk && desligamentoOk && e.desligamento < e.admissao) {
    erros.push({ campo: 'desligamento', mensagem: 'A saída não pode ser antes da admissão.' });
  }
  if (!AVISOS_POR_MOTIVO[e.motivo].includes(e.aviso)) {
    erros.push({ campo: 'aviso', mensagem: 'Esse tipo de aviso prévio não combina com o motivo da saída.' });
  }
  return [...erros, ...validarDependentes(e.dependentes)];
}

/** Calcula as verbas da rescisão. Espera uma entrada que já passou por `validarRescisao`. */
export function calcularRescisao(e: EntradaRescisao, tabela: TabelaLegal): ResultadoRescisao {
  const regra = REGRAS[e.motivo];
  const diasAviso = Math.min(90, 30 + 3 * anosCompletos(e.admissao, e.desligamento));
  // No aviso trabalhado, a pessoa trabalha no máximo 30 dias; os dias da Lei 12.506 que passam disso
  // são indenizados (Nota Técnica 184/2012 do MTE). Só vale quando a empresa dispensa.
  const diasAvisoIndenizado =
    regra.avisoIndenizado === 0
      ? 0
      : e.aviso === 'indenizado'
        ? diasAviso
        : e.aviso === 'trabalhado'
          ? Math.max(0, diasAviso - 30)
          : 0;
  const temAvisoIndenizado = diasAvisoIndenizado > 0;
  // O aviso indenizado conta como tempo de serviço, por inteiro, inclusive no acordo.
  const fimProjetado = temAvisoIndenizado ? somarDias(e.desligamento, diasAvisoIndenizado) : e.desligamento;

  const verbas: LinhaVerba[] = [];
  /** Soma por tipo de verba, para aplicar as incidências da tabela. */
  const porVerba: Partial<Record<Verba, Centavos>> = {};
  const provento = (chave: string, rotulo: string, verba: Verba, valor: Centavos) => {
    verbas.push({ chave, rotulo, valor, aplicavel: true });
    porVerba[verba] = (porVerba[verba] ?? 0) + valor;
  };
  const naoSeAplica = (chave: string, rotulo: string, explicacao: string) => {
    verbas.push({ chave, rotulo, valor: 0, aplicavel: false, explicacao });
  };

  // Saldo de salário: dias do mês do desligamento, do dia 1 (ou da admissão) até a saída, no máximo 30.
  const inicioDoMes = `${e.desligamento.slice(0, 8)}01`;
  const primeiroDia = e.admissao > inicioDoMes ? e.admissao : inicioDoMes;
  // Mês inteiro trabalhado (do dia 1 ao último dia, inclusive fevereiro) é mês fechado: 30/30.
  const mesInteiro = primeiroDia === inicioDoMes && somarDias(e.desligamento, 1).endsWith('-01');
  const diasNoMes = mesInteiro ? 30 : Math.min(30, Number(e.desligamento.slice(8)) - Number(primeiroDia.slice(8)) + 1);
  provento('saldoSalario', 'Saldo de salário', 'saldoSalario', proporcional(e.salario, diasNoMes, 30));

  if (temAvisoIndenizado) {
    const aviso = arredondar(proporcional(e.salario, diasAvisoIndenizado, 30) * regra.avisoIndenizado);
    provento('avisoIndenizado', 'Aviso prévio indenizado', 'avisoIndenizado', aviso);
  } else {
    naoSeAplica(
      'avisoIndenizado',
      'Aviso prévio indenizado',
      regra.avisoIndenizado > 0
        ? 'O aviso foi trabalhado, então já está no seu salário.'
        : `Não existe aviso prévio indenizado ${regra.nome}.`,
    );
  }

  if (regra.decimo) {
    // O aviso indenizado conta como tempo de serviço e pode terminar no ano seguinte: aí o 13º do ano
    // da saída fecha em dezembro e começa a contar o do ano novo (Lei 4.090, art. 1º; CLT, art. 487, § 1º).
    const anoSaida = e.desligamento.slice(0, 4);
    if (fimProjetado.slice(0, 4) > anoSaida) {
      const avosAnoSaida = avosDecimo(e.admissao, `${anoSaida}-12-31`);
      provento('decimoTerceiro', `13º salário de ${anoSaida}`, 'decimoTerceiro', proporcional(e.salario, avosAnoSaida, 12));
      const avosAnoSeguinte = avosDecimo(e.admissao, fimProjetado);
      provento(
        'decimoTerceiroSeguinte',
        `13º proporcional de ${fimProjetado.slice(0, 4)}`,
        'decimoTerceiro',
        proporcional(e.salario, avosAnoSeguinte, 12),
      );
    } else {
      provento('decimoTerceiro', '13º proporcional', 'decimoTerceiro', proporcional(e.salario, avosDecimo(e.admissao, fimProjetado), 12));
    }
  } else {
    naoSeAplica('decimoTerceiro', '13º proporcional', `Não se recebe 13º proporcional ${regra.nome}.`);
  }

  if (e.feriasVencidas) {
    provento('feriasVencidas', 'Férias vencidas', 'feriasIndenizadas', e.salario);
    provento('tercoFeriasVencidas', '1/3 das férias vencidas', 'feriasIndenizadas', proporcional(e.salario, 1, 3));
  } else {
    naoSeAplica('feriasVencidas', 'Férias vencidas', 'Você informou que não tem férias vencidas.');
    naoSeAplica('tercoFeriasVencidas', '1/3 das férias vencidas', 'Você informou que não tem férias vencidas.');
  }

  if (regra.feriasProporcionais) {
    const feriasProporcionais = proporcional(e.salario, avosFerias(e.admissao, fimProjetado), 12);
    provento('feriasProporcionais', 'Férias proporcionais', 'feriasIndenizadas', feriasProporcionais);
    provento('tercoFeriasProporcionais', '1/3 das férias proporcionais', 'feriasIndenizadas', proporcional(feriasProporcionais, 1, 3));
  } else {
    naoSeAplica('feriasProporcionais', 'Férias proporcionais', `Não se recebem férias proporcionais ${regra.nome}.`);
    naoSeAplica('tercoFeriasProporcionais', '1/3 das férias proporcionais', `Não se recebem férias proporcionais ${regra.nome}.`);
  }

  // Tributos: o 13º é tributado em separado; as demais verbas somam conforme a incidência de cada uma.
  const baseMensal = (tributo: 'inss' | 'irrf') =>
    (Object.entries(porVerba) as [Verba, Centavos][])
      .filter(([verba]) => verba !== 'decimoTerceiro' && tabela.incidencias[verba][tributo])
      .reduce((soma, [, valor]) => soma + valor, 0);
  const decimo = porVerba.decimoTerceiro ?? 0;
  const incideDecimo = tabela.incidencias.decimoTerceiro;

  const inssSaldo = calcularInss(baseMensal('inss'), tabela).total;
  const inssDecimo = incideDecimo.inss ? calcularInss(decimo, tabela).total : 0;
  const irrfSaldo = calcularIrrf(
    { rendimento: baseMensal('irrf'), inss: inssSaldo, dependentes: e.dependentes, pensao: 0 },
    tabela,
  ).total;
  const irrfDecimo = incideDecimo.irrf
    ? calcularIrrf(
        { rendimento: decimo, inss: inssDecimo, dependentes: e.dependentes, pensao: 0, ...tabela.regrasVerba.decimoTerceiro },
        tabela,
      ).total
    : 0;

  // `0 - x` em vez de `-x` para nunca produzir -0.
  verbas.push({ chave: 'inssSaldo', rotulo: 'INSS', valor: 0 - inssSaldo, aplicavel: true });
  verbas.push({ chave: 'inssDecimo', rotulo: 'INSS do 13º', valor: 0 - inssDecimo, aplicavel: true });
  verbas.push({ chave: 'irrfSaldo', rotulo: 'Imposto de renda', valor: 0 - irrfSaldo, aplicavel: true });
  verbas.push({ chave: 'irrfDecimo', rotulo: 'Imposto de renda do 13º', valor: 0 - irrfDecimo, aplicavel: true });

  if (e.motivo === 'pedidoDemissao' && e.aviso === 'naoCumprido') {
    verbas.push({ chave: 'descontoAviso', rotulo: 'Desconto do aviso prévio não cumprido', valor: 0 - e.salario, aplicavel: true });
  } else {
    naoSeAplica('descontoAviso', 'Desconto do aviso prévio não cumprido', 'Só há desconto quando quem pede demissão não cumpre o aviso.');
  }

  const bruto = verbas.reduce((soma, v) => soma + Math.max(0, v.valor), 0);
  const descontos = verbas.reduce((soma, v) => soma + Math.max(0, 0 - v.valor), 0);

  const estimado = e.saldoFgts === null;
  const saldo = e.saldoFgts ?? porcentagem(e.salario, tabela.fgts.aliquota) * mesesCompletos(e.admissao, e.desligamento);
  const multa = porcentagem(saldo, regra.multaFgts(tabela));
  const fracaoSaque = regra.saqueFgts(tabela);
  const saque = fracaoSaque > 0 ? porcentagem(saldo, fracaoSaque) + multa : 0;

  return {
    diasAviso,
    diasAvisoIndenizado,
    fimProjetado,
    verbas,
    bruto,
    descontos,
    liquido: Math.max(0, bruto - descontos),
    descontosExcedemBruto: descontos > bruto,
    fgts: { saldo, estimado, multa, saque },
    seguroDesemprego: regra.seguro,
  };
}
