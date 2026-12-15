import { proporcional, porcentagem, arredondar, type Centavos } from '../calc/dinheiro';

export function taxaMensal(taxa: number, anual: boolean) {
  return anual ? Math.expm1(Math.log1p(taxa / 100) / 12) : taxa / 100;
}

export function aplicacao(inicial: Centavos, aporte: Centavos, prazo: number, taxa: number) {
  let saldo = inicial;
  const linhas: number[][] = [];
  for (let mes = 1; mes <= prazo; mes++) {
    saldo += Math.sign(taxa) * porcentagem(saldo, Math.abs(taxa)) + aporte;
    if (!Number.isSafeInteger(saldo)) throw new RangeError('Reduza os valores, a taxa ou o prazo.');
    const investido = inicial + mes * aporte;
    linhas.push([mes, investido, saldo - investido, saldo]);
  }
  return linhas;
}

interface Extra {
  mes: number;
  valor: Centavos;
}
export function financiar(
  sistema: 'SAC' | 'Price',
  principal: Centavos,
  prazo: number,
  taxa: number,
  extras: Extra[],
  reduzirPrazo: boolean,
) {
  const linhas: number[][] = [];
  let saldo = principal;
  let juros = 0;
  let amortizacaoBase = 0;
  let parcelaBase = 0;
  let recalcular = true;
  for (let mes = 1; mes <= prazo && saldo > 0; mes++) {
    const faltam = prazo - mes + 1;
    if (recalcular) {
      amortizacaoBase = proporcional(saldo, 1, faltam);
      parcelaBase =
        taxa === 0 ? amortizacaoBase : arredondar((saldo * taxa) / -Math.expm1(-faltam * Math.log1p(taxa)));
    }
    const juro = porcentagem(saldo, taxa);
    const prevista = sistema === 'SAC' ? amortizacaoBase : parcelaBase - juro;
    const amortizacao = faltam === 1 ? saldo : Math.min(saldo, Math.max(0, prevista));
    const pedido = extras.reduce((s, e) => (e.mes === mes ? s + e.valor : s), 0);
    const extra = Math.min(pedido, saldo - amortizacao);
    juros += juro;
    saldo -= amortizacao + extra;
    linhas.push([mes, juro + amortizacao, juro, amortizacao, extra, saldo]);
    recalcular = extra > 0 && !reduzirPrazo;
  }
  return { linhas, juros, total: principal + juros };
}
