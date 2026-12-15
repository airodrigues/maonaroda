import { soma, dv, dois, conferir, mascara, completar, baseEstadual, regras } from './estadual';
const modelos: Record<string, string> = {
  cpf: '###.###.###-##',
  cnpj: '##.###.###/####-##',
  'pis-pasep': '###.#####.##-#',
  cnh: '#########-##',
};
const tamanhos: Record<string, number> = { cpf: 9, cnpj: 12, cnh: 9, 'pis-pasep': 10 };
const ie = 'inscricao-estadual';
export function limpar(v: string) {
  return v.replace(/[.\s/\-]/g, '').toUpperCase();
}
export function formatar(tipo: string, n: string, uf = 'SP') {
  let i = 0;
  const modelo = tipo === ie ? mascara(uf, n.length) : modelos[tipo];
  return modelo?.replace(/#/g, () => n[i++] ?? '') ?? n;
}
function montar(tipo: string, n: string, uf: string) {
  switch (tipo) {
    case 'cpf':
      return dois(n, 11);
    case 'cnpj':
      return dois(n);
    case 'pis-pasep':
      return n + dv(soma(n));
    case 'cnh': {
      const a = [...n].reduce((s, c, i) => s + Number(c) * (9 - i), 0) % 11;
      const b = [...n].reduce((s, c, i) => s + Number(c) * (i + 1), 0) % 11;
      return n + (a % 10) + (((b + (a === 10 ? 9 : 0)) % 11) % 10);
    }
    default:
      return completar(uf, n);
  }
}
export function validar(tipo: string, valor: string, uf = 'SP') {
  const n = limpar(valor);
  if (/^(.)\1*$/.test(n) || /[^a-zA-Z0-9.\s/\-]/.test(valor)) return false;
  if (tipo === ie) return conferir(uf, n);
  if (tipo === 'cnpj' ? !/^[A-Z0-9]{12}\d{2}$/.test(n) : !/^\d{11}$/.test(n)) return false;
  return montar(tipo, n.slice(0, tamanhos[tipo]), uf) === n;
}
export function gerar(tipo: string, qtd: number, uf = 'SP', alfa = false) {
  if (!Number.isInteger(qtd) || qtd < 1 || qtd > 1000) throw Error('Escolha de 1 a 1.000 registros.');
  const valores = new Set<string>();
  const [formato, prefixo] = tipo === ie ? regras[uf]! : ['', ''];
  const tamanho = tipo === ie ? baseEstadual(uf, formato.replace(/[^#]/g, '').length) : tamanhos[tipo]!;
  const letras = tipo === 'cnpj' && alfa;
  const caracteres = letras ? '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ' : '0123456789';
  for (let i = 0; valores.size < qtd && i < qtd * 30; i++) {
    const bytes = crypto.getRandomValues(new Uint8Array(tamanho - prefixo.length));
    const base = prefixo + Array.from(bytes, (b) => caracteres[b % caracteres.length]).join('');
    if (letras && !/[A-Z]/.test(base)) continue;
    const numero = montar(tipo, base, uf);
    if (validar(tipo, numero, uf)) valores.add(numero);
  }
  if (valores.size !== qtd) throw Error('Não foi possível gerar o lote. Tente novamente.');
  return [...valores];
}
const estados: Record<string, string> = {
  '11': 'RO',
  '12': 'AC',
  '13': 'AM',
  '14': 'RR',
  '15': 'PA',
  '16': 'AP',
  '17': 'TO',
  '21': 'MA',
  '22': 'PI',
  '23': 'CE',
  '24': 'RN',
  '25': 'PB',
  '26': 'PE',
  '27': 'AL',
  '28': 'SE',
  '29': 'BA',
  '31': 'MG',
  '32': 'ES',
  '33': 'RJ',
  '35': 'SP',
  '41': 'PR',
  '42': 'SC',
  '43': 'RS',
  '50': 'MS',
  '51': 'MT',
  '52': 'GO',
  '53': 'DF',
};
export function lerChave(valor: string) {
  const n = valor.replace(/\s/g, '').toUpperCase();
  if (!/^\d{6}[A-Z0-9]{12}\d{26}$/.test(n))
    throw Error('Informe 44 caracteres. Letras só são aceitas no CNPJ.');
  const uf = estados[n.slice(0, 2)],
    mes = n.slice(4, 6),
    codigo = n.slice(20, 22);
  const modelo = codigo === '55' ? 'NF-e' : codigo === '57' ? 'CT-e' : '';
  if (!modelo) throw Error('Use NF-e (55) ou CT-e (57).');
  if (!uf || +mes < 1 || +mes > 12 || !+n.slice(25, 34)) throw Error('UF, mês ou número inválido.');
  if (dv(soma(n.slice(0, 43))) !== Number(n[43])) throw Error('O dígito verificador da chave não confere.');
  const id = n.slice(6, 20);
  const cpf = id.startsWith('000') && validar('cpf', id.slice(3));
  if (!cpf && !validar('cnpj', id)) throw Error('Confira a identificação do emitente.');
  const tipo = n[34]!;
  const modos: Record<string, string> = {
    '1': 'Normal',
    '2': 'FS-IA',
    '3': 'SCAN',
    '4': 'EPEC',
    '5': 'FS-DA',
    '6': 'SVC-AN',
    '7': 'SVC-RS',
    '8': 'SVC-SP',
  };
  if (!modos[tipo]) throw Error('Tipo de emissão desconhecido.');
  return {
    modelo,
    campos: [
      ['Estado', n.slice(0, 2), uf],
      ['Emissão', n.slice(2, 6), mes + '/20' + n.slice(2, 4)],
      [cpf ? 'CPF' : 'CNPJ', id, cpf ? formatar('cpf', id.slice(3)) : formatar('cnpj', id)],
      ['Modelo', codigo, modelo],
      ['Série', n.slice(22, 25)],
      ['Número', n.slice(25, 34)],
      ['Tipo de emissão', tipo, modos[tipo]],
      ['Código numérico', n.slice(35, 43)],
      ['Dígito verificador', n.slice(-1), 'Confere'],
    ] as const,
  };
}
