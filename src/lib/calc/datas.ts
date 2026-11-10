/**
 * Datas como texto ISO `AAAA-MM-DD`, sempre calculadas em UTC para que o fuso
 * do navegador nunca mude o dia.
 */
const DIA_MS = 86_400_000;

function paraUtc(iso: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return NaN;
  const [ano, mes, dia] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  // Date.UTC "conserta" 30/02 para março; só vale se o dia volta igual.
  const igual = data.getUTCFullYear() === ano && data.getUTCMonth() === mes - 1 && data.getUTCDate() === dia;
  return igual && ano >= 1900 ? data.getTime() : NaN;
}

function paraIso(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

export function dataValida(iso: string): boolean {
  return !Number.isNaN(paraUtc(iso));
}

export function somarDias(iso: string, dias: number): string {
  return paraIso(paraUtc(iso) + dias * DIA_MS);
}

/** Dias corridos de `inicio` até `fim`, sem contar o dia de início. */
export function diasEntre(inicio: string, fim: string): number {
  return Math.round((paraUtc(fim) - paraUtc(inicio)) / DIA_MS);
}

/** "2026-03-15" vira "15/03/2026". */
export function formatarData(iso: string): string {
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}

function partes(data: string): [ano: number, mes: number, dia: number] {
  const [ano = 0, mes = 0, dia = 0] = data.split('-').map(Number);
  return [ano, mes, dia];
}

function ultimoDiaDoMes(ano: number, mes: number): number {
  return new Date(Date.UTC(ano, mes, 0)).getUTCDate();
}

function montar(ano: number, mes: number, dia: number): string {
  return `${String(ano).padStart(4, '0')}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

/** Soma meses mantendo o dia; se o mês de destino é mais curto, cai no último dia dele. */
function somarMeses(data: string, meses: number): string {
  const [ano, mes, dia] = partes(data);
  const indice = ano * 12 + (mes - 1) + meses;
  const [anoDestino, mesDestino] = [Math.floor(indice / 12), (indice % 12) + 1];
  return montar(anoDestino, mesDestino, Math.min(dia, ultimoDiaDoMes(anoDestino, mesDestino)));
}

/** Aniversários completos entre as datas. Quem entrou em 29/02 só completa o ano em 01/03. */
export function anosCompletos(inicio: string, fim: string): number {
  const [anoI, mesI, diaI] = partes(inicio);
  const [anoF, mesF, diaF] = partes(fim);
  const antesDoAniversario = mesF < mesI || (mesF === mesI && diaF < diaI);
  return Math.max(0, anoF - anoI - (antesDoAniversario ? 1 : 0));
}

export function mesesCompletos(inicio: string, fim: string): number {
  const [anoI, mesI, diaI] = partes(inicio);
  const [anoF, mesF, diaF] = partes(fim);
  return Math.max(0, (anoF - anoI) * 12 + (mesF - mesI) - (diaF < diaI ? 1 : 0));
}

/** Avos de 13º: meses do ano civil de `fim` com 15 dias ou mais trabalhados (0 a 12). */
export function avosDecimo(admissao: string, fim: string): number {
  const [ano, mesFim] = partes(fim);
  let avos = 0;
  for (let mes = 1; mes <= mesFim; mes++) {
    const primeiro = montar(ano, mes, 1);
    const ultimo = montar(ano, mes, ultimoDiaDoMes(ano, mes));
    const de = admissao > primeiro ? admissao : primeiro;
    const ate = fim < ultimo ? fim : ultimo;
    if (diasEntre(de, ate) + 1 >= 15) avos++;
  }
  return avos;
}

/**
 * Avos de férias proporcionais: meses desde o último aniversário da admissão até `fim`;
 * a fração final de 15 dias ou mais conta como um mês (0 a 12).
 */
export function avosFerias(admissao: string, fim: string): number {
  if (fim < admissao) return 0;
  const inicioPeriodo = somarMeses(admissao, anosCompletos(admissao, fim) * 12);
  const fimExclusivo = somarDias(fim, 1);
  let meses = 0;
  while (meses < 12 && somarMeses(inicioPeriodo, meses + 1) <= fimExclusivo) meses++;
  if (meses >= 12) return 12;
  const sobra = diasEntre(somarMeses(inicioPeriodo, meses), fimExclusivo);
  return meses + (sobra >= 15 ? 1 : 0);
}
