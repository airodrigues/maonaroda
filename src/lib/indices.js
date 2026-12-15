import { conferidoEm, series } from '../data/indices.js';
export const iniciais = Object.fromEntries(
  Object.entries(series).map(([id, serie]) => [
    id,
    {
      nome: serie.nome,
      unidade: serie.unidade,
      valores: Object.fromEntries(
        Object.entries(serie.valores).map(([periodo, taxa]) => [
          periodo,
          { taxa, fonte: serie.fonte, atualizado: conferidoEm },
        ]),
      ),
    },
  ]),
);

export async function lerIndices(env) {
  const indices = structuredClone(iniciais);
  if (!env.VISUAL) return indices;
  await Promise.all(
    Object.keys(indices).map(async (id) => {
      const salvo = await env.VISUAL.get('indice:' + id);
      if (salvo) Object.assign(indices[id].valores, JSON.parse(salvo));
    }),
  );
  return indices;
}

export async function gravarIndice(env, form) {
  const id = form.get('indice');
  if (!Object.hasOwn(series, id)) return 'Índice inválido.';
  const periodo = form.get('periodo') || '';
  const mensal = id === 'ipca' || id === 'igpm';
  const data = mensal ? periodo + '-01' : periodo;
  const hoje = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
  if (
    !/^20\d\d-\d\d-\d\d$/.test(data) ||
    !Number.isFinite(Date.parse(data)) ||
    new Date(data).toISOString().slice(0, 10) !== data ||
    data > hoje
  )
    return 'Referência inválida ou futura.';
  const entrada = (form.get('taxa') || '').trim();
  const taxa = Number(entrada.replace(',', '.'));
  if (!/^-?\d+([.,]\d{1,6})?$/.test(entrada) || taxa <= -100 || taxa > 1000)
    return 'Confira a taxa e use até seis casas decimais.';
  let fonte;
  try {
    fonte = new URL(form.get('fonte'));
  } catch {
    return 'Informe o link da fonte.';
  }
  if (fonte.protocol !== 'https:' || fonte.username || fonte.password || fonte.href.length > 500)
    return 'Use um endereço HTTPS público.';
  const chave = 'indice:' + id;
  const salvos = JSON.parse((await env.VISUAL.get(chave)) || '{}');
  if (salvos[periodo] && form.get('revisao') !== salvos[periodo].revisao)
    return 'O período já foi editado. Reabra a referência pelo histórico.';
  salvos[periodo] = { taxa, fonte: fonte.href, atualizado: hoje, revisao: crypto.randomUUID() };
  await env.VISUAL.put(chave, JSON.stringify(salvos));
  return null;
}
