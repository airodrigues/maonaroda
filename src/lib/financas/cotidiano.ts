import { arredondar, porcentagem, type Centavos } from '../calc/dinheiro';
import { dataValida, diasEntre, somarDias } from '../calc/datas';
import { calendario } from '../../data/legal/2026';

// Preços em milésimos de real, consumo em centésimos de km/l.
export function combustivel(
  etanol: number,
  gasolina: number,
  rendimentoE: number,
  rendimentoG: number,
  km: number,
) {
  const diferenca = etanol * rendimentoG - gasolina * rendimentoE;
  const escolha = diferenca === 0 ? 'Empate' : diferenca < 0 ? 'Etanol' : 'Gasolina';
  const custoE = arredondar((etanol * 10 * km) / rendimentoE);
  const custoG = arredondar((gasolina * 10 * km) / rendimentoG);
  return {
    escolha,
    custoE,
    custoG,
    economia: Math.abs(custoE - custoG),
    equilibrio: (gasolina * rendimentoE) / rendimentoG,
  };
}
export function porcentagens(modo: string, a: number, b: number) {
  switch (modo) {
    case 'inversa':
      return a === 0 ? null : (b / a) * 100;
    case 'variacao':
      return a === 0 ? null : ((b - a) / a) * 100;
    case 'aumento':
      return a * (1 + b / 100);
    case 'desconto':
      return a * (1 - b / 100);
    default:
      return (a * b) / 100;
  }
}
export function energia(
  watts: number,
  quantidade: number,
  minutos: number,
  dias: number,
  tarifaMicros: number,
) {
  const kwh = (watts * quantidade * minutos * dias) / 60000;
  return { kwh, custo: arredondar((kwh * tarifaMicros) / 10000) };
}
export function reajuste(aluguel: Centavos, taxa: number) {
  return aluguel + Math.sign(taxa) * porcentagem(aluguel, Math.abs(taxa) / 100);
}
export function compras(pessoas: number, porcao: number, fator: number, tamanho: number, preco: Centavos) {
  const quantidade = Math.ceil(pessoas * porcao * fator);
  const pacotes = Math.ceil(quantidade / tamanho);
  return { quantidade, pacotes, total: pacotes * preco };
}
export function dias(
  inicio: string,
  fim: string,
  incluirInicio: boolean,
  incluirFim: boolean,
  adicionais: string[],
  sabado = false,
) {
  if (!dataValida(inicio) || !dataValida(fim) || fim < inicio) throw new Error('Confira as datas.');
  const locais = new Set(adicionais);
  const feriados: { data: string; nome: string }[] = [];
  const distancia = diasEntre(inicio, fim);
  const corridos = Math.max(0, distancia + 1 - Number(!incluirInicio) - Number(!incluirFim));
  let descanso = 0;
  for (let i = 0; i < corridos; i++) {
    const data = somarDias(inicio, i + Number(!incluirInicio));
    const semana = new Date(data).getUTCDay();
    if (semana === 0 || (!sabado && semana === 6)) {
      descanso++;
      continue;
    }
    const ano = Number(data.slice(0, 4));
    const dia = data.slice(5);
    const nome = dia === calendario.paixao[ano] ? 'Paixão de Cristo' : calendario.fixos[dia];
    if (nome || locais.has(data)) feriados.push({ data, nome: nome || 'Data adicional' });
  }
  return { corridos, uteis: corridos - descanso - feriados.length, descanso, feriados };
}
