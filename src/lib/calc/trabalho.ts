import { TABELA_2026 as tabela, TRABALHO_2026 as regras } from '../../data/legal/2026';
import { arredondar, porcentagem, proporcional, VALOR_MAXIMO, type Centavos } from './dinheiro';
import { calcularSalarioLiquido, validarSalario } from './salario-liquido';
import { calcularDecimoTerceiro, validarDecimo } from './decimo-terceiro';
import { calcularFerias, validarFerias } from './ferias';

function validarIntervalo(v: number, min: number, max: number, nome: string, inteiro = true) {
  if (!Number.isFinite(v) || v < min || v > max || (inteiro && !Number.isInteger(v)))
    throw Error(nome + ' deve ficar entre ' + min + ' e ' + max + (inteiro ? ' em números inteiros.' : '.'));
}
function validarValor(...valores: Centavos[]) {
  if (valores.some((v) => !Number.isSafeInteger(v) || v < 0 || v > VALOR_MAXIMO))
    throw Error('Informe valores de R$ 0 a R$ 10 milhões.');
}
function validarSalarioPositivo(v: Centavos) {
  validarValor(v);
  if (!v) throw Error('Informe uma remuneração maior que zero.');
}
export function calcularComparacao(
  salario: Centavos,
  dependentes: number,
  beneficios: Centavos,
  nota: Centavos,
  meses: number,
  taxa: number,
  custos: Centavos,
) {
  validarSalarioPositivo(salario);
  validarSalarioPositivo(nota);
  validarValor(beneficios, custos);
  validarIntervalo(meses, 1, 12, 'Meses faturados');
  validarIntervalo(taxa, 0, 99.99, 'A taxa PJ', false);
  const entrada = { bruto: salario, dependentes, pensao: 0, outrosDescontos: 0 };
  const decimo = { salario, dependentes, meses: 12, mediaAdicionais: 0 };
  const descanso = {
    salario,
    dependentes,
    dias: 30,
    diasVendidos: 0,
    adiantar13: false,
    mediaAdicionais: 0,
    inicio: null,
  };
  const erro = [...validarSalario(entrada), ...validarDecimo(decimo), ...validarFerias(descanso)][0];
  if (erro) throw Error(erro.mensagem);
  const mensal = calcularSalarioLiquido(entrada, tabela).liquido;
  const ferias = calcularFerias(descanso, tabela).liquido;
  const gratificacao = calcularDecimoTerceiro(decimo, tabela).liquidoTotal;
  const clt = mensal * 11 + ferias + gratificacao + beneficios * 12;
  const impostos = porcentagem(nota, taxa / 100) * meses;
  const pj = nota * meses - impostos - custos * 12;
  const equivalente = Math.ceil((clt + custos * 12) / meses / (1 - taxa / 100));
  return { clt, pj, impostos, mensal, ferias, gratificacao, diferenca: pj - clt, equivalente };
}
export function calcularHoras(
  salario: Centavos,
  divisor: number,
  diurnas: number,
  normais: number,
  noturnas: number,
  extra: number,
  adicional: number,
  uteis: number,
  folgas: number,
) {
  validarSalarioPositivo(salario);
  validarIntervalo(divisor, 1, 744, 'Divisor mensal');
  for (const h of [diurnas, normais, noturnas, diurnas + normais + noturnas])
    validarIntervalo(h, 0, 744, 'Horas', false);
  validarIntervalo(extra, regras.horas.extra, 1000, 'Adicional de hora extra', false);
  validarIntervalo(adicional, regras.horas.noturno, 1000, 'Adicional noturno', false);
  validarIntervalo(uteis, 1, 31, 'Dias úteis');
  validarIntervalo(folgas, 0, 31 - uteis, 'Descansos e feriados');
  const hora = salario / divisor;
  const fator = 60 / regras.horas.minutosNoturnos;
  const extras = arredondar(hora * diurnas * (1 + extra / 100));
  const noturno = arredondar((hora * normais * fator * adicional) / 100);
  const extrasNoite = arredondar(hora * noturnas * fator * (1 + adicional / 100) * (1 + extra / 100));
  const subtotal = extras + noturno + extrasNoite;
  const dsr = proporcional(subtotal, folgas, uteis);
  return { hora: arredondar(hora), extras, noturno, extrasNoite, dsr, total: subtotal + dsr };
}
export function calcularSeguro(salarios: Centavos[], pedido: number, recentes: number, meses: number) {
  const t = regras.seguro;
  validarIntervalo(salarios.length, 1, 3, 'Quantidade de salários');
  salarios.forEach(validarSalarioPositivo);
  validarIntervalo(pedido, 1, t.pedidos.length, 'Solicitação');
  const regra = t.pedidos[pedido - 1]!;
  validarIntervalo(recentes, 0, regra.janela, 'Meses com salário');
  validarIntervalo(meses, recentes, t.periodo, 'Meses de vínculo');
  const media = arredondar(salarios.reduce((s, v) => s + v, 0) / salarios.length);
  const base = Math.max(
    tabela.salarioMinimo,
    media <= t.primeira
      ? porcentagem(media, t.inicial)
      : media <= t.segunda
        ? t.fixa + porcentagem(media - t.primeira, t.excedente)
        : t.teto,
  );
  const parcelas = recentes < regra.minimo ? 0 : t.parcelas.find((p) => meses >= p.meses)!.quantidade;
  const parcela = parcelas ? Math.ceil(base / 100) * 100 : 0;
  return { media, base, parcelas, parcela, total: parcela * parcelas };
}
function aniversario(saldo: Centavos) {
  const faixa = regras.saque.find((f) => f.ate === null || saldo <= f.ate)!;
  return porcentagem(saldo, faixa.taxa) + faixa.adicional;
}
export function calcularFundo(
  inicial: Centavos,
  salario: Centavos,
  meses: number,
  decimos: number,
  aprendiz: boolean,
) {
  validarValor(inicial, salario);
  validarIntervalo(meses, 0, 600, 'Prazo');
  validarIntervalo(decimos, 0, Math.ceil(meses / 12), 'Quantidade de 13º integrais');
  const mensal = porcentagem(salario, aprendiz ? regras.aprendiz : tabela.fgts.aliquota);
  const saldo = inicial + mensal * (meses + decimos);
  return { mensal, saldo, saque: aniversario(inicial), futuro: aniversario(saldo) };
}
export function calcularBolsa(
  mensal: Centavos,
  base: number,
  pagos: number,
  diaria: Centavos,
  viagens: number,
  meses: number,
  usados: number,
) {
  validarValor(mensal, diaria);
  validarIntervalo(base, 1, 31, 'Dias de referência');
  validarIntervalo(pagos, 0, base, 'Dias remunerados');
  validarIntervalo(viagens, 0, pagos, 'Dias com transporte');
  validarIntervalo(meses, 0, 120, 'Meses completos');
  const adquirido = (meses * regras.recessoAnual) / 12;
  validarIntervalo(usados, 0, adquirido, 'Recesso utilizado', false);
  const dias = adquirido - usados,
    bolsa = proporcional(mensal, pagos, base),
    transporte = diaria * viagens;
  return {
    bolsa,
    transporte,
    total: bolsa + transporte,
    dias,
    recesso: proporcional(mensal, dias, regras.recessoAnual),
  };
}
