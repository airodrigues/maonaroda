<script lang="ts">
  import { onMount } from 'svelte';
  import Campo from '../mei/Campo.svelte';
  import Numero from './Numero.svelte';
  import { reajuste } from '../../lib/financas/cotidiano';
  import { base, carregar, dataBR, periodos } from '../../lib/financas/indicadores';
  import { numero, real, dinheiro, exibir } from '../../lib/financas/numeros';
  let aluguel = $state(''),
    manual = $state(''),
    indice = $state<'ipca' | 'igpm' | 'manual'>('ipca');
  let dados = $state(base),
    falha = $state(false),
    periodo = $state('');
  onMount(() => {
    carregar()
      .then((res) => (dados = res))
      .catch(() => (falha = true));
  });
  const serie = $derived(indice === 'manual' ? null : dados[indice]);
  const meses = $derived(serie ? periodos(serie) : []);
  const fim = $derived(periodo || meses[0] || '');
  const referencia = $derived(serie?.valores[fim]);
  const taxa = $derived(serie ? (referencia?.taxa ?? NaN) : numero(manual));
  const atual = $derived(dinheiro(aluguel));
  const novo = $derived(atual > 0 && taxa > -100 && taxa <= 1000 ? reajuste(atual, taxa) : null);
  function inicio(data: string) {
    const d = new Date(data + '-01T00:00:00Z');
    d.setUTCMonth(d.getUTCMonth() - 11);
    return dataBR(d.toISOString().slice(0, 7));
  }
</script>

<div class="campos-mei">
  <Campo rotulo="Aluguel atual (R$)" tipo="moeda" bind:valor={aluguel} />
  <label>
    Índice<select bind:value={indice} onchange={() => (periodo = '')}>
      <option value="ipca">IPCA</option><option value="igpm">IGP-M</option><option value="manual">
        Percentual personalizado
      </option>
    </select>
  </label>
  {#if serie}
    <label>
      Mês final do acumulado<select bind:value={periodo}>
        <option value="">Mais recente · {dataBR(meses[0]!)}</option>
        {#each meses as mes}<option value={mes}>{dataBR(mes)}</option>{/each}
      </select>
    </label>
    {#if referencia}
      <small>
        De {inicio(fim)} a {dataBR(fim)} · atualizado em {dataBR(referencia.atualizado)} ·
        <a class="underline" href={referencia.fonte} target="_blank" rel="noreferrer">Fonte do índice</a>
      </small>
      <button
        class="botao botao-claro"
        onclick={() => {
          manual = String(taxa).replace('.', ',');
          indice = 'manual';
        }}
      >
        Editar percentual nesta simulação
      </button>
    {/if}
    {#if falha}<small>Sem acesso às atualizações. Confira o período da tabela local.</small>{/if}
  {:else}<Numero rotulo="Reajuste (%)" negativo bind:valor={manual} />{/if}
  <small>Confira o mês de referência e as cláusulas do contrato, inclusive para índices negativos.</small>
</div>
<div class="resumo-mei" aria-live="polite">
  <h2>Novo aluguel</h2>
  {#if novo !== null}<strong>{real(novo)}</strong>
    <p>Diferença mensal <b>{real(novo - atual)}</b></p>
    <p>Diferença em 12 meses <b>{real((novo - atual) * 12)}</b></p>
  {:else}Informe um aluguel positivo e uma taxa acima de −100% e até 1.000%.{/if}
  {#if Number.isFinite(taxa)}<p>{serie?.nome || 'Taxa manual'} <b>{exibir(taxa, 6)}%</b></p>
    <p>Fator de correção <b>{exibir(1 + taxa / 100, 8)}</b></p>{/if}
  {#if serie}
    <h3>Histórico de reajustes</h3>
    <small>Variação nos 12 meses até cada referência.</small>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex (A tabela precisa de foco para rolar pelo teclado.) -->
    <div class="rolagem" tabindex="0" role="region" aria-label="Histórico de reajustes">
      <table>
        <thead><tr><th>Mês</th><th>Índice</th><th>Sobre o aluguel atual</th></tr></thead>
        <tbody>
          {#each meses as mes}{@const valor = serie.valores[mes]!.taxa}<tr>
              <td>{dataBR(mes)}</td><td>{exibir(valor, 6)}%</td><td>
                {atual > 0 ? real(reajuste(atual, valor)) : '—'}
              </td>
            </tr>{/each}
        </tbody>
      </table>
    </div>
  {/if}
</div>
