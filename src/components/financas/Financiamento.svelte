<script lang="ts">
  import Campo from '../mei/Campo.svelte';
  import Numero from './Numero.svelte';
  import Relatorio from './Relatorio.svelte';
  import { dinheiro, numero, inteiro, real } from '../../lib/financas/numeros';
  import { financiar, taxaMensal } from '../../lib/financas/simulacao';
  let bem = $state(''),
    entrada = $state(''),
    taxa = $state(''),
    anual = $state(true),
    prazo = $state('120');
  let extras = $state<{ mes: string; valor: string }[]>([]),
    reduzir = $state(true),
    sistema = $state<'SAC' | 'Price'>('SAC');
  const principal = $derived(dinheiro(bem) - dinheiro(entrada)),
    meses = $derived(inteiro(prazo, 600, 1));
  const contas = $derived.by(() => {
    const taxaInformada = numero(taxa);
    const pagamentos = extras.map((p) => ({ mes: inteiro(p.mes, meses, 1), valor: dinheiro(p.valor) }));
    if (
      !(principal > 0 && meses && taxaInformada >= 0 && taxaInformada <= 1000) ||
      pagamentos.some((p) => !p.mes || !(p.valor > 0))
    )
      return null;
    const mensal = taxaMensal(taxaInformada, anual);
    return (['SAC', 'Price'] as const).map((nome) => {
      const original = financiar(nome, principal, meses, mensal, [], false);
      const conta = financiar(nome, principal, meses, mensal, pagamentos, reduzir);
      return { nome, ...conta, economia: original.juros - conta.juros };
    });
  });
  const atual = $derived(contas?.find((c) => c.nome === sistema));
</script>

<div class="campos-mei">
  <Campo rotulo="Valor do bem (R$)" tipo="moeda" bind:valor={bem} />
  <Campo rotulo="Entrada (R$)" tipo="moeda" bind:valor={entrada} />
  <div class="meses">
    <Numero rotulo="Taxa efetiva (%)" bind:valor={taxa} /><label>
      Período da taxa<select bind:value={anual}>
        <option value={true}>Anual</option><option value={false}>Mensal</option>
      </select>
    </label>
  </div>
  <Numero rotulo="Prazo em meses" inteiro bind:valor={prazo} />
  <h2>Amortização extra</h2>
  <label>
    Objetivo<select bind:value={reduzir}>
      <option value={true}>Reduzir prazo</option><option value={false}>Reduzir prestação</option>
    </select>
  </label>
  {#each extras as p, i}
    <fieldset>
      <legend>Pagamento {i + 1}</legend>
      <Numero rotulo="Após a parcela" inteiro bind:valor={p.mes} />
      <Campo rotulo="Valor extra (R$)" tipo="moeda" bind:valor={p.valor} />
      <button class="botao botao-claro" onclick={() => extras.splice(i, 1)}>Remover pagamento {i + 1}</button>
    </fieldset>
  {/each}
  <button class="botao" onclick={() => extras.push({ mes: '1', valor: '' })}>Adicionar pagamento</button>
  <small>O extra é limitado ao saldo após a parcela. Pagamentos posteriores à quitação são ignorados.</small>
</div>
<div class="resumo-mei" aria-live="polite">
  {#if contas}
    <h2>Valor financiado</h2>
    <strong>{real(principal)}</strong>
    {#each contas as conta}
      <h3>{conta.nome} · {conta.linhas.length} parcelas</h3>
      <p>Primeira parcela <b>{real(conta.linhas[0]![1]!)}</b></p>
      <p>Última parcela <b>{real(conta.linhas.at(-1)![1]!)}</b></p>
      <p>Juros totais <b>{real(conta.juros)}</b></p>
      <p>Total com entrada <b>{real(conta.total + dinheiro(entrada))}</b></p>
      {#if extras.length}<p>Economia de juros <b>{real(conta.economia)}</b></p>{/if}
    {/each}
  {:else}Informe o valor do bem, uma entrada menor, taxa de 0 a 1.000% e prazo de 1 a 600 meses. Confira os
    pagamentos extras.{/if}
  <small>
    Parcelas sem seguros, tarifas ou correção monetária. O total inclui a entrada e os extras utilizados.
  </small>
</div>
{#if atual}
  <label class="largura-total">
    Tabela para visualizar e exportar<select bind:value={sistema}>
      <option>SAC</option><option>Price</option>
    </select>
  </label>
  <Relatorio
    dados={{
      titulo: 'Financiamento ' + sistema,
      descricao:
        'Taxa de ' +
        taxa +
        '% ' +
        (anual ? 'ao ano' : 'ao mês') +
        ' | Total com entrada ' +
        real(atual.total + dinheiro(entrada)) +
        ' | Juros ' +
        real(atual.juros),
      colunas: ['Mês', 'Parcela', 'Juros', 'Amortização', 'Extra', 'Saldo'],
      linhas: atual.linhas,
    }}
  />
{/if}
