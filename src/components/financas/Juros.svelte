<script lang="ts">
  import { onMount } from 'svelte';
  import Campo from '../mei/Campo.svelte';
  import Numero from './Numero.svelte';
  import Relatorio from './Relatorio.svelte';
  import { dinheiro, numero, inteiro, real, decimal } from '../../lib/financas/numeros';
  import { aplicacao, taxaMensal } from '../../lib/financas/simulacao';
  import { base, recente, carregar, dataBR } from '../../lib/financas/indicadores';
  let capital = $state(''),
    aporte = $state(''),
    prazo = $state('12'),
    taxa = $state('1'),
    anual = $state(false);
  let indices = $state(base),
    falha = $state(false);
  const referencias = ['cdi', 'selic', 'poupanca'] as const;
  let personalizadas = $state<Record<string, string>>({});
  onMount(() => {
    carregar()
      .then((res) => (indices = res))
      .catch(() => (falha = true));
  });
  const meses = $derived(inteiro(prazo, 600, 1));
  const inicial = $derived(dinheiro(capital)),
    mensal = $derived(dinheiro(aporte));
  const resultado = $derived.by(() => {
    if (!meses || !(inicial + mensal > 0)) return null;
    const taxas = [
      taxa,
      ...referencias.map((id) => personalizadas[id] ?? decimal(recente(indices[id]).taxa)),
    ].map((v) => numero(v));
    if (!taxas.every((t) => t > -100 && t <= 1000)) return null;
    try {
      const series = taxas.map((t, i) =>
        aplicacao(inicial, mensal, meses, taxaMensal(t, i === 0 ? anual : i !== 3)),
      );
      const linhas = series[0]!.map((linha, i) => [...linha, ...series.slice(1).map((s) => s[i]![3]!)]);
      return { linhas, final: linhas.at(-1)! };
    } catch {
      return null;
    }
  });
</script>

<div class="campos-mei">
  <Campo rotulo="Capital inicial (R$)" tipo="moeda" bind:valor={capital} />
  <Campo rotulo="Aporte mensal (R$)" tipo="moeda" bind:valor={aporte} />
  <div class="meses">
    <Numero rotulo="Taxa efetiva (%)" bind:valor={taxa} negativo />
    <label>
      Período da taxa<select bind:value={anual}>
        <option value={false}>Mensal</option><option value={true}>Anual</option>
      </select>
    </label>
  </div>
  <Numero rotulo="Prazo em meses" inteiro bind:valor={prazo} />
  <details>
    <summary>Editar taxas de comparação</summary>
    {#each referencias as id}
      {@const ref = recente(indices[id])}
      <label>
        {indices[id].nome} (% {indices[id].unidade})
        <input
          inputmode="decimal"
          value={personalizadas[id] ?? decimal(ref.taxa)}
          oninput={(e) => (personalizadas[id] = e.currentTarget.value)}
        />
      </label>
      <small>
        Referência de {dataBR(ref.periodo)} · atualizada em {dataBR(ref.atualizado)} ·
        <a class="underline" href={ref.fonte} target="_blank" rel="noreferrer">Fonte</a>
      </small>
    {/each}
    <button class="botao botao-claro" onclick={() => (personalizadas = {})}>Restaurar referências</button>
  </details>
  {#if falha}<small>Sem acesso às atualizações. Usando as taxas locais com as datas acima.</small>{/if}
</div>
<div class="resumo-mei" aria-live="polite">
  <h2>Saldo bruto projetado</h2>
  {#if resultado}
    <strong>{real(resultado.final[3]!)}</strong>
    <p>Capital e aportes <b>{real(resultado.final[1]!)}</b></p>
    <p>Juros acumulados <b>{real(resultado.final[2]!)}</b></p>
    <h3>Mesmo prazo e aportes</h3>
    {#each referencias as id, i}
      <p>
        <span>
          {indices[id].nome} · {personalizadas[id] ?? decimal(recente(indices[id]).taxa)}% {indices[id]
            .unidade}<br /><small>
            {personalizadas[id] === undefined ? dataBR(recente(indices[id]).periodo) : 'Taxa personalizada'}
          </small>
        </span><b>{real(resultado.final[4 + i]!)}</b>
      </p>
    {/each}
  {:else}Informe capital ou aporte positivo e prazo de 1 a 600 meses. Confira as taxas ou reduza a projeção se
    o total exceder a precisão disponível.{/if}
  <small>
    Taxas constantes e aportes no fim do mês. Projeções antes de impostos e custos. A poupança repete o
    rendimento mensal de referência, inclusive TR.
  </small>
</div>
{#if resultado}
  <Relatorio
    dados={{
      titulo: 'Juros compostos',
      descricao:
        'Taxa de ' +
        taxa +
        '% ' +
        (anual ? 'ao ano' : 'ao mês') +
        ' | Aporte mensal de ' +
        real(mensal) +
        ' | Saldos brutos com taxas constantes',
      colunas: ['Mês', 'Investido', 'Juros', 'CDI', 'Selic', 'Poupança', 'Saldo'],
      linhas: resultado.linhas.map((l) => [...l.slice(0, 3), ...l.slice(4), l[3]!]),
    }}
  />
{/if}
