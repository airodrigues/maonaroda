import { dataValida } from './calc/datas';
import { VALOR_MAXIMO } from './calc/dinheiro';

/**
 * Entradas de uma calculadora guardadas nos parâmetros da URL, para o link compartilhado
 * abrir já preenchido. O que vem da URL não é confiável: cada campo é validado contra o
 * esquema e o que não passar é simplesmente ignorado.
 */
export type CampoEsquema =
  | { tipo: 'moeda' }
  | { tipo: 'inteiro'; min: number; max: number }
  | { tipo: 'data' }
  | { tipo: 'opcao'; opcoes: readonly string[] }
  | { tipo: 'booleano' };

export type Esquema = Record<string, CampoEsquema>;

function lerCampo(texto: string, campo: CampoEsquema): unknown {
  switch (campo.tipo) {
    case 'moeda': {
      // Reais com ponto decimal: "5000.50".
      const m = /^(\d{1,9})(?:\.(\d{1,2}))?$/.exec(texto);
      if (!m) return undefined;
      const centavos = Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0'));
      return centavos <= VALOR_MAXIMO ? centavos : undefined;
    }
    case 'inteiro': {
      if (!/^\d{1,9}$/.test(texto)) return undefined;
      const n = Number(texto);
      return n >= campo.min && n <= campo.max ? n : undefined;
    }
    case 'data':
      return dataValida(texto) ? texto : undefined;
    case 'opcao':
      return campo.opcoes.includes(texto) ? texto : undefined;
    case 'booleano':
      return texto === '1' ? true : undefined;
  }
}

/** Lê `location.search` e devolve só as chaves do esquema com valor válido. */
export function lerEstado(busca: string, esquema: Esquema): Record<string, unknown> {
  const parametros = new URLSearchParams(busca);
  const estado: Record<string, unknown> = {};
  for (const [chave, campo] of Object.entries(esquema)) {
    const texto = parametros.get(chave);
    if (texto === null) continue;
    const valor = lerCampo(texto, campo);
    if (valor !== undefined) estado[chave] = valor;
  }
  return estado;
}

/** Monta "?bruto=5000.50&dependentes=2". Omite o que está vazio, nulo ou falso. */
export function montarBusca(valores: Record<string, unknown>, esquema: Esquema): string {
  const parametros = new URLSearchParams();
  for (const [chave, campo] of Object.entries(esquema)) {
    const valor = valores[chave];
    if (valor === null || valor === undefined || valor === '' || valor === false) continue;
    if (campo.tipo === 'moeda') {
      if (typeof valor === 'number') parametros.set(chave, (valor / 100).toFixed(2));
    } else if (campo.tipo === 'booleano') {
      parametros.set(chave, '1');
    } else {
      parametros.set(chave, String(valor));
    }
  }
  const texto = parametros.toString();
  return texto ? `?${texto}` : '';
}
