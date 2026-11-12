/** Valor monetário em centavos inteiros. Nenhuma conta de dinheiro é feita em reais com ponto flutuante. */
export type Centavos = number;

/** R$ 10 milhões: teto aceito nos campos de valor. */
export const VALOR_MAXIMO: Centavos = 1_000_000_000;

/** Arredonda para o centavo inteiro mais próximo, metade para cima. */
export function arredondar(valor: number): Centavos {
  // A folga cobre produtos como 0,075 * 1410 que o ponto flutuante deixa um fio abaixo de ,5.
  return Math.round(valor + 1e-9);
}

export function porcentagem(base: Centavos, aliquota: number): Centavos {
  return arredondar(base * aliquota);
}

export function proporcional(valor: Centavos, numerador: number, denominador: number): Centavos {
  return arredondar((valor * numerador) / denominador);
}

/** Separa parte inteira (só dígitos) e decimal do texto digitado; null se não tem forma de número. */
function separarMoeda(texto: string): { digitos: string; decimal: string } | null {
  const limpo = texto.replace(/R\$/gi, '').replace(/\s/g, '');
  if (!/^\d[\d.]*(,\d{0,2})?$/.test(limpo)) return null;

  // Com vírgula, ela é o decimal e os pontos são milhar. Só com ponto, um único ponto
  // seguido de 1 ou 2 dígitos é decimal ("5000.5"); qualquer outro ponto é milhar ("5.000").
  const porVirgula = limpo.split(',');
  const pontoDecimal = porVirgula.length === 1 ? /^(\d+)\.(\d{1,2})$/.exec(limpo) : null;
  const inteiro = pontoDecimal?.[1] ?? porVirgula[0] ?? '';
  const decimal = pontoDecimal?.[2] ?? porVirgula[1] ?? '';
  return { digitos: inteiro.replace(/\./g, ''), decimal };
}

/** Centavos do texto, sem olhar o limite; null se não é número ou é grande demais para contar. */
function centavosSemLimite(texto: string): Centavos | null {
  const partes = separarMoeda(texto);
  if (!partes) return null;
  if (partes.digitos.length > 11) return Infinity;
  return Number(partes.digitos) * 100 + Number(partes.decimal.padEnd(2, '0'));
}

/**
 * Lê o que a pessoa digitou ou colou ("5.000,50", "5000.5", "R$ 5.000") e devolve centavos.
 * Texto vazio, lixo ou valor acima de VALOR_MAXIMO devolvem null.
 */
export function parseMoeda(texto: string): Centavos | null {
  const valor = centavosSemLimite(texto);
  return valor === null || valor > VALOR_MAXIMO ? null : valor;
}

/** O texto é um número, mas passa de VALOR_MAXIMO (para o campo explicar por que recusou). */
export function excedeMaximo(texto: string): boolean {
  const valor = centavosSemLimite(texto);
  return valor !== null && valor > VALOR_MAXIMO;
}

const formatoMoeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** "R$ 5.000,50", com espaço comum entre o símbolo e o número. */
export function formatarMoeda(valor: Centavos): string {
  return formatoMoeda.format(valor / 100).replace(/ /g, ' ');
}

/** Fração para percentual: 0,10376 vira "10,4%". */
export function formatarPercentual(fracao: number, casas = 1): string {
  const numero = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  }).format(fracao * 100);
  return `${numero}%`;
}
