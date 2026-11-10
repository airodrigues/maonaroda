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
