export { formatarMoeda as real, arredondar } from '../calc/dinheiro';
import { moeda } from '../calc/mei';
export const dinheiro = (valor: string) => moeda(valor) ?? NaN;
export function numero(texto: string, casas = 6) {
  const valor = texto.trim().replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(valor) || (valor.split('.')[1]?.length ?? 0) > casas) return NaN;
  return Number(valor);
}
export function inteiro(texto: string, maximo: number, minimo = 0) {
  const n = numero(texto, 0);
  return n >= minimo && n <= maximo ? n : NaN;
}
export function exibir(n: number, casas = 2) {
  return n.toLocaleString('pt-BR', { maximumFractionDigits: casas });
}
export function decimal(n: number) {
  return String(n).replace('.', ',');
}
