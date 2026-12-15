import type { Centavos } from './dinheiro';
import { telefoneBrasil } from './mei';

// CRC-16/CCITT-FALSE do BR Code, incluindo o identificador e o tamanho do CRC.
export function crc(texto: string) {
  let valor = 0xffff;
  for (const letra of texto) {
    valor ^= letra.charCodeAt(0) << 8;
    for (let i = 0; i < 8; i++) valor = ((valor << 1) ^ (valor & 0x8000 ? 0x1021 : 0)) & 0xffff;
  }
  return valor.toString(16).toUpperCase().padStart(4, '0');
}

function documentoValido(numero: string, tamanho: number) {
  if (numero.length !== tamanho || /^(\d)\1+$/.test(numero)) return false;
  for (let fim = tamanho - 2; fim < tamanho; fim++) {
    let soma = 0;
    for (let i = 0; i < fim; i++) {
      const peso = tamanho === 11 ? fim + 1 - i : 2 + ((fim - i - 1) % 8);
      soma += Number(numero[i]) * peso;
    }
    const resto = soma % 11;
    if ((resto < 2 ? 0 : 11 - resto) !== Number(numero[fim])) return false;
  }
  return true;
}

function chavePix(tipo: string, valor: string) {
  const chave = valor.trim().toLowerCase();
  if (tipo === 'email' && /^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(chave)) return chave;
  if (tipo === 'aleatoria' && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/.test(chave)) return chave;
  const numero = chave.replace(/[\s()./-]/g, '');
  if (tipo === 'telefone') {
    const telefone = telefoneBrasil(numero.replace(/^\+/, ''));
    if (telefone) return '+' + telefone;
  }
  if (
    (tipo === 'cpf' || tipo === 'cnpj') &&
    /^\d+$/.test(numero) &&
    documentoValido(numero, tipo === 'cpf' ? 11 : 14)
  )
    return numero;
  throw new Error('Confira a chave e o tipo selecionado.');
}
function campo(id: string, valor: string) {
  if (valor.length > 99) throw new Error('Chave e descrição muito longas. Encurte a descrição.');
  return id + String(valor.length).padStart(2, '0') + valor;
}
function normalizar(texto: string) {
  return texto
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toUpperCase()
    .replace(/[^A-Z0-9 .-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
export function pix(
  tipo: string,
  chave: string,
  nome: string,
  cidade: string,
  valor: Centavos,
  descricao: string,
) {
  const pessoa = normalizar(nome);
  const local = normalizar(cidade);
  if (!pessoa || !local || pessoa.length > 25 || local.length > 15)
    throw new Error('Confira o nome (até 25 caracteres) e a cidade (até 15).');
  const detalhe = normalizar(descricao);
  const conta =
    campo('00', 'br.gov.bcb.pix') +
    campo('01', chavePix(tipo, chave)) +
    (detalhe ? campo('02', detalhe) : '');
  const quantia = valor
    ? campo('54', Math.floor(valor / 100) + '.' + String(valor % 100).padStart(2, '0'))
    : '';
  const codigo =
    '000201' +
    campo('26', conta) +
    '520400005303986' +
    quantia +
    '5802BR' +
    campo('59', pessoa) +
    campo('60', local) +
    '62070503***6304';
  return codigo + crc(codigo);
}
