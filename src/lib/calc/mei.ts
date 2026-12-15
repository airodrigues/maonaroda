import { MEI_2026, TABELA_2026 } from '../../data/legal/2026';
import { parseMoeda, porcentagem, proporcional, type Centavos } from './dinheiro';

export function moeda(texto: string) {
  const valor = texto.trim();
  if (!valor) return 0;
  if (!/^(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d{1,2})?$|^\d+\.\d{1,2}$/.test(valor)) return null;
  return parseMoeda(valor);
}

export function percentual(texto: string) {
  const valor = texto.trim() || '0';
  if (!/^\d+([,.]\d{1,4})?$/.test(valor)) return null;
  const taxa = Number(valor.replace(',', '.'));
  return taxa <= 100 ? taxa : null;
}

export function preco(base: Centavos, encargos: number, margem: number) {
  const divisor = 1000000 - Math.round((encargos + margem) * 10000);
  if (base <= 0 || divisor <= 0 || encargos < 0 || margem < 0) return null;
  const venda = Math.ceil((base * 1000000) / divisor);
  const minimo = Math.ceil((base * 1000000) / (1000000 - Math.round(encargos * 10000)));
  const taxas = porcentagem(venda, encargos / 100);
  return { venda, minimo, taxas, lucro: venda - taxas - base };
}

export function limite(caminhoneiro: boolean, meses: number, receita: Centavos) {
  const regra = caminhoneiro ? MEI_2026.caminhoneiro : MEI_2026.comum;
  const teto = meses === 12 ? regra.anual : regra.mensal * meses;
  const saldo = teto - receita;
  return { teto, saldo, retroativo: -saldo > porcentagem(teto, MEI_2026.excesso) };
}

export function custo(salario: Centavos, beneficios: Centavos) {
  const fgts = porcentagem(salario, TABELA_2026.fgts.aliquota);
  const patronal = porcentagem(salario, MEI_2026.contribuicaoPatronal);
  const mensal = salario + fgts + patronal + beneficios;
  const terco = proporcional(salario, 1, 3);
  const encargosExtras =
    fgts +
    patronal +
    porcentagem(terco, MEI_2026.contribuicaoPatronal) +
    porcentagem(terco, TABELA_2026.fgts.aliquota);
  const anual = mensal * 12 + salario + terco + encargosExtras;
  return { mensal, anual, media: proporcional(anual, 1, 12), fgts, patronal, terco, encargosExtras };
}

export function retencoes(bruto: Centavos, itens: { base: Centavos; taxa: number }[]) {
  if (bruto <= 0 || itens.some((i) => i.base < 0 || i.base > bruto || i.taxa < 0 || i.taxa > 100))
    return null;
  const valores = itens.map((i) => porcentagem(i.base, i.taxa / 100));
  const total = valores.reduce((s, v) => s + v, 0);
  return total > bruto ? null : { valores, total, liquido: bruto - total };
}

export function telefoneBrasil(numero: string) {
  const local = numero.replace(/^55(?=\d{10,11}$)/, '');
  return /^[1-9]\d(?:9\d{8}|[2-5]\d{7})$/.test(local) ? '55' + local : '';
}

export function link(ddi: string, telefone: string, mensagem: string) {
  const pais = ddi.trim().replace(/^\+/, '');
  if (!/^[1-9]\d{0,2}$/.test(pais) || !/^\+?[\d()\s.-]+$/.test(telefone.trim())) return '';
  const digitos = telefone.replace(/\D/g, '');
  let numero = telefone.trim().startsWith('+') ? digitos : pais + digitos;
  if (pais === '55') numero = telefoneBrasil(digitos);
  if (!numero.startsWith(pais) || !/^\d{8,15}$/.test(numero)) return '';
  return 'https://wa.me/' + numero + (mensagem ? '?text=' + encodeURIComponent(mensagem) : '');
}
