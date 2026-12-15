const escapar = (valor) =>
  String(valor)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');

export function painelIndices(indices, url) {
  const campos = Object.entries(indices)
    .map(([id, serie]) => {
      const periodos = Object.keys(serie.valores).sort().reverse();
      const solicitado = url.searchParams.get(id);
      const periodo = periodos.includes(solicitado) ? solicitado : periodos[0];
      const dado = serie.valores[periodo];
      const tipo = periodo.length === 7 ? 'month' : 'date';
      const historico = periodos
        .map(
          (p) =>
            `<a href="?${id}=${p}#${id}">${p.split('-').reverse().join('/')} · ${serie.valores[p].taxa}%</a>`,
        )
        .join(' ');
      return `<form class="indice" id="${id}" action="/admin/" method="post">
 <h3>${serie.nome} <small>% ${serie.unidade}</small></h3>
 <input type="hidden" name="indice" value="${id}">
 <input type="hidden" name="revisao" value="${dado.revisao || ''}">
 <label>Referência<input required name="periodo" type="${tipo}" value="${periodo}"></label>
 <label>Taxa (%)<input required name="taxa" inputmode="decimal" value="${String(dado.taxa).replace('.', ',')}"></label>
 <label>Fonte<input required type="url" name="fonte" maxlength="500" value="${escapar(dado.fonte)}"></label>
 <small>Atualizado em ${dado.atualizado.split('-').reverse().join('/')}</small>
 <button>Salvar ${serie.nome}</button>
 <details><summary>Histórico e correções</summary>${historico}</details>
 </form>`;
    })
    .join('');
  return `<h2 id="indices">Índices econômicos</h2>
 <p>Altere a referência para adicionar um período. Para corrigir um valor, abra o período no histórico. A poupança usa a data inicial do rendimento mensal.</p>
 ${url.searchParams.has('indiceSalvo') ? '<p role="status">Índice salvo. A atualização pode levar alguns minutos.</p>' : ''}
 <section class="indices">${campos}</section>`;
}
