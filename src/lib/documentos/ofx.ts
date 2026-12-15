import type { Centavos } from '../calc/dinheiro';
interface Item {
  data: string;
  descricao: string;
  valor: Centavos;
  id: string;
  repetido: boolean;
}
interface Grupo {
  conta: string;
  moeda: string;
  itens: Item[];
  entradas: Centavos;
  saidas: Centavos;
}
export function csv(linhas: (string | number)[][]) {
  return (
    '\uFEFF' +
    linhas
      .map((l) =>
        l
          .map((v) => {
            const texto = typeof v === 'number' ? decimal(v) : (/^[\s\uFEFF]*[=+@-]/.test(v) ? "'" : '') + v;
            return '"' + texto.replace(/"/g, '""') + '"';
          })
          .join(';'),
      )
      .join('\r\n')
  );
}
function decimal(v: number) {
  return (
    (v < 0 ? '-' : '') + Math.floor(Math.abs(v) / 100) + ',' + String(Math.abs(v) % 100).padStart(2, '0')
  );
}
export function baixar(blob: Blob, nome: string) {
  const a = document.createElement('a');
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
export async function exportar(grupos: Grupo[], tipo: 'csv' | 'xlsx') {
  const colunas = ['Conta', 'Moeda', 'Data', 'Descrição', 'Valor', 'Identificador', 'Possível duplicata'];
  const linhas = grupos.flatMap((g) =>
    g.itens.map((t) => [g.conta, g.moeda, t.data, t.descricao, t.valor, t.id, t.repetido ? 'Sim' : '']),
  );
  if (tipo === 'csv')
    return baixar(new Blob([csv([colunas, ...linhas])], { type: 'text/csv;charset=utf-8' }), 'extrato.csv');
  const { default: escrever } = await import('write-excel-file/universal');
  const planilha = await escrever(
    [
      colunas.map((value) => ({ value, fontWeight: 'bold' as const })),
      ...linhas.map((l) =>
        l.map((v) =>
          typeof v === 'number' ? { value: v / 100, format: '#,##0.00' } : { value: v, type: String },
        ),
      ),
    ],
    { columns: [27, 11, 15, 48, 20, 28, 22].map((width) => ({ width })) },
  ).toBlob();
  baixar(planilha, 'extrato.xlsx');
}
export async function abrir(arquivo: File) {
  if (arquivo.size > 5 * 1024 * 1024) throw Error('Escolha um OFX de até 5 MB.');
  const dados = await arquivo.arrayBuffer();
  let texto: string;
  try {
    texto = new TextDecoder('utf-8', { fatal: true }).decode(dados);
  } catch {
    texto = new TextDecoder('windows-1252').decode(dados);
  }
  return lerOfx(texto);
}
function campo(s: string, nome: string) {
  return (s.match(new RegExp('<' + nome + '\\s*>([^<]*)', 'i'))?.[1] ?? '')
    .trim()
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&');
}
function lancamento(s: string, i: number) {
  const bruto = campo(s, 'TRNAMT');
  const partes = /^([+-]?)(\d+)(?:[.,](\d{1,2})0*)?$/.exec(bruto);
  const data = campo(s, 'DTPOSTED');
  const dia = data.slice(6, 8),
    mes = data.slice(4, 6),
    ano = data.slice(0, 4);
  const iso = ano + '-' + mes + '-' + dia;
  const d = new Date(iso + 'T00:00:00Z');
  if (!partes || !Number.isFinite(+d) || d.toISOString().slice(0, 10) !== iso)
    throw Error('Confira a data e o valor no lançamento ' + i + '.');
  const valor =
    (Number(partes[2]) * 100 + Number((partes[3] ?? '').padEnd(2, '0'))) * (partes[1] === '-' ? -1 : 1);
  const id = campo(s, 'FITID');
  const descricao =
    [...new Set([campo(s, 'NAME'), campo(s, 'MEMO')].filter(Boolean))].join(' · ') || campo(s, 'TRNTYPE');
  if (descricao.length > 32000 || id.length > 32000)
    throw Error('Texto muito longo no lançamento ' + i + '.');
  return { data: [dia, mes, ano].join('/'), valor, id, descricao, repetido: false };
}
// Extrai apenas os blocos financeiros. OFX 1.x pode omitir o fechamento dos campos simples.
export function lerOfx(s: string): Grupo[] {
  const falha = 'OFX incompleto ou incompatível. Use um extrato de conta ou cartão com lançamentos.';
  if (!/<OFX\s*>/i.test(s) || !/<\/OFX>\s*$/i.test(s) || /<!DOCTYPE|<!ENTITY|<INVSTMTRS/i.test(s))
    throw Error(falha);
  // Impede que texto no CDATA seja confundido com outro lançamento.
  s = s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, (_, v: string) =>
    v.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;'),
  );
  if (s.includes('<![CDATA[')) throw Error(falha);
  const grupos: Grupo[] = [];
  let total = 0;
  for (const m of s.matchAll(/<(CCSTMTRS|STMTRS)\s*>([\s\S]*?)<\/\1>/gi)) {
    const bloco = m[2]!;
    const moeda = campo(bloco, 'CURDEF').toUpperCase();
    const conta = campo(bloco, 'ACCTID');
    if (
      !/^[A-Z]{3}$/.test(moeda) ||
      !conta ||
      conta.length > 256 ||
      !/<BANKTRANLIST\s*>[\s\S]*<\/BANKTRANLIST>/i.test(bloco)
    )
      throw Error(falha);
    const grupo: Grupo = {
      conta: [m[1]!.toUpperCase() === 'STMTRS' ? 'Conta' : 'Cartão', campo(bloco, 'BANKID'), conta]
        .filter(Boolean)
        .join(' · '),
      moeda,
      entradas: 0,
      saidas: 0,
      itens: [],
    };
    const vistos = new Set<string>();
    for (const linha of bloco.matchAll(/<STMTTRN\s*>([\s\S]*?)<\/STMTTRN>/gi)) {
      if (++total > 20000) throw Error('Use até 20.000 lançamentos por arquivo.');
      const item = lancamento(linha[1]!, total);
      const chave = item.id || JSON.stringify([item.data, item.valor, item.descricao]);
      item.repetido = vistos.has(chave);
      vistos.add(chave);
      if (item.valor > 0) grupo.entradas += item.valor;
      else grupo.saidas -= item.valor;
      if (
        !Number.isSafeInteger(grupo.entradas) ||
        !Number.isSafeInteger(grupo.saidas) ||
        Math.max(grupo.entradas, grupo.saidas) > 999999999999999
      )
        throw Error('O valor excede a precisão da planilha.');
      grupo.itens.push(item);
    }
    grupos.push(grupo);
  }
  if (
    !total ||
    total !== s.match(/<STMTTRN\b/gi)?.length ||
    total !== s.match(/<\/STMTTRN>/gi)?.length ||
    grupos.length !== s.match(/<(CCSTMTRS|STMTRS)\b/gi)?.length
  )
    throw Error(falha);
  return grupos;
}
