// Pesos da direita para a esquerda, reiniciando em 2 após o limite.
export function soma(n: string, max = 9) {
  return [...n].reduce((s, c, i) => s + (c.charCodeAt(0) - 48) * (2 + ((n.length - i - 1) % (max - 1))), 0);
}
export function dv(total: number) {
  const r = total % 11;
  return r < 2 ? 0 : 11 - r;
}
export function dois(n: string, max = 9) {
  const a = n + dv(soma(n, max));
  return a + dv(soma(a, max));
}

// Máscara de emissão e início usado para gerar dados sintéticos.
export const regras: Record<string, [string, string]> = {
  AC: ['##.###.###/###-##', '01'],
  AL: ['########-#', '240'],
  AP: ['########-#', '03'],
  AM: ['##.###.###-#', '04'],
  BA: ['#######-##', '1'],
  CE: ['##.######-#', '06'],
  DF: ['##.###.###/###-##', '07'],
  ES: ['###.###.##-#', '08'],
  GO: ['##.###.###-#', '10'],
  MA: ['##.###.###-#', '12'],
  MT: ['##########-#', '0013'],
  MS: ['########-#', '28'],
  MG: ['###.###.###/####', '06'],
  PA: ['##.###.###-#', '15'],
  PB: ['########-#', '16'],
  PR: ['###.#####-##', '90'],
  PE: ['#######-##', '0'],
  PI: ['##.###.###-#', '19'],
  RJ: ['##.###.##-#', '1'],
  RN: ['##.#.###.###-#', '20'],
  RS: ['###/#######', '096'],
  RO: ['#############-#', '000000'],
  RR: ['########-#', '24'],
  SC: ['###.###.###', '25'],
  SP: ['###.###.###.###', '11'],
  SE: ['########-#', '27'],
  TO: ['##.###.###-#', '29'],
};
const prefixos: Record<string, RegExp> = {
  AC: /^01/,
  AL: /^24/,
  AP: /^03/,
  CE: /^0[67]/,
  DF: /^0[78]/,
  GO: /^(1[01]|2\d)/,
  MA: /^12/,
  MS: /^(28|50)/,
  PA: /^(15|7[5-9])/,
  RN: /^20/,
  RR: /^24/,
  TO: /^29/,
};
const alternativas: Record<string, Record<number, string>> = {
  BA: { 8: '######-##' },
  MT: { 9: '##.###.###-#' },
  PE: { 14: '##.#.###.#######-#' },
  RN: { 9: '##.###.###-#' },
  RO: { 9: '###.#####-#' },
  TO: { 11: '## ## ###### #' },
  SP: { 13: '#-########.#/###' },
};
export function mascara(uf: string, tamanho: number) {
  return alternativas[uf]?.[tamanho] ?? regras[uf]?.[0] ?? '';
}

function paulista(n: string) {
  return ([...n].reduce((s, c, i) => s + Number(c) * [1, 3, 4, 5, 6, 7, 8, 10][i]!, 0) % 11) % 10;
}

export function completar(uf: string, n: string) {
  switch (uf) {
    case 'AC':
    case 'DF':
      return dois(n);
    case 'PR':
      return dois(n, 7);
    case 'PE':
      return n.length === 7
        ? dois(n)
        : n + ((11 - ((soma(n) - [...n.slice(0, 5)].reduce((s, c) => s + Number(c), 0)) % 11)) % 10);
    case 'MG': {
      const intercalado = n.slice(0, 3) + '0' + n.slice(3);
      const total = [...intercalado].reduce((s, c, i) => {
        const p = Number(c) * (1 + (i % 2));
        return s + (p % 10) + Math.floor(p / 10);
      }, 0);
      const a = n + ((10 - (total % 10)) % 10);
      return a + dv(soma(a, 11));
    }
    case 'SP': {
      const a = n.slice(0, 8) + paulista(n.slice(0, 8)) + n.slice(8);
      return a + ((soma(a, 10) % 11) % 10);
    }
    case 'BA': {
      const modulo = '679'.includes(n.at(-6)!) ? 11 : 10;
      const digito = (v: string) => (modulo === 10 ? (10 - (soma(v) % 10)) % 10 : dv(soma(v)));
      const b = digito(n);
      return n + digito(n + b) + b;
    }
    case 'AP': {
      const [p, d] =
        Number(n) <= 3017000
          ? ([5, 0] as const)
          : Number(n) <= 3019022
            ? ([9, 1] as const)
            : ([0, 0] as const);
      const r = (soma(n) + p) % 11;
      return n + (r === 0 ? d : dv(r));
    }
    case 'RR':
      return n + ([...n].reduce((s, c, i) => s + Number(c) * (i + 1), 0) % 9);
    case 'RO':
      return n + ((11 - (soma(n.length === 8 ? n.slice(3) : n) % 11)) % 10);
    case 'RJ':
      return n + dv(soma(n, 7));
    case 'RN':
      return n + dv(soma(n, 10));
    case 'TO':
      return n + dv(soma(n.length === 10 ? n.slice(0, 2) + n.slice(4) : n));
    default:
      return n + dv(soma(n));
  }
}
export function baseEstadual(uf: string, tamanho: number) {
  if (uf === 'SP') return 10;
  return tamanho - (['AC', 'DF', 'PR', 'MG', 'BA'].includes(uf) || (uf === 'PE' && tamanho === 9) ? 2 : 1);
}
export function conferir(uf: string, n: string) {
  if (!Object.hasOwn(regras, uf) || mascara(uf, n.length).replace(/[^#]/g, '').length !== n.length)
    return false;
  if (uf === 'SP' && n.length === 13) return /^P\d{12}$/.test(n) && paulista(n.slice(1, 9)) === Number(n[9]);
  if (!/^\d+$/.test(n) || (prefixos[uf] && !prefixos[uf].test(n))) return false;
  if (uf === 'TO' && n.length === 11 && !/^29(01|02|03|99)/.test(n)) return false;
  const base = uf === 'SP' ? n.slice(0, 8) + n.slice(9, 11) : n.slice(0, baseEstadual(uf, n.length));
  return completar(uf, base) === n;
}
