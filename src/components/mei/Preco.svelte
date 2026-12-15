<script lang="ts">
  import Campo from './Campo.svelte';
  import { moeda, percentual, preco } from '../../lib/calc/mei';
  import { formatarMoeda as real, formatarPercentual } from '../../lib/calc/dinheiro';
  let custo = $state(''),
    fixos = $state(''),
    cartao = $state(''),
    impostos = $state(''),
    outros = $state(''),
    margem = $state('');
  const base = $derived((moeda(custo) ?? NaN) + (moeda(fixos) ?? NaN));
  const taxas = $derived([cartao, impostos, outros].reduce((s, v) => s + (percentual(v) ?? NaN), 0));
  const meta = $derived(percentual(margem));
  const conta = $derived(Number.isFinite(base + taxas) && meta !== null ? preco(base, taxas, meta) : null);
</script>

<div class="campos-mei">
  <Campo rotulo="Custo unitário (R$)" tipo="moeda" bind:valor={custo} />
  <Campo rotulo="Despesas fixas por unidade (R$)" tipo="moeda" bind:valor={fixos} />
  <Campo rotulo="Cartão (%)" tipo="taxa" bind:valor={cartao} />
  <Campo rotulo="Impostos sobre a venda (%)" tipo="taxa" bind:valor={impostos} />
  <Campo rotulo="Outras taxas e comissões (%)" tipo="taxa" bind:valor={outros} />
  <Campo rotulo="Margem desejada (%)" tipo="taxa" bind:valor={margem} />
</div>
<div class="resumo-mei" aria-live="polite">
  {#if conta}
    <h2>Preço sugerido</h2>
    <strong>{real(conta.venda)}</strong>
    <p>Preço mínimo <b>{real(conta.minimo)}</b></p>
    <p>Custos e despesas <b>{real(base)}</b></p>
    <p>Taxas e impostos <b>{real(conta.taxas)}</b></p>
    <p>Lucro por unidade <b>{real(conta.lucro)}</b></p>
    <p>Margem efetiva <b>{formatarPercentual(conta.lucro / conta.venda, 2)}</b></p>
    <p>
      Markup multiplicador <b>
        {(conta.venda / base).toLocaleString('pt-BR', { maximumFractionDigits: 4 })}×
      </b>
    </p>
  {:else if taxas + (meta ?? 0) >= 100}A soma das taxas e da margem deve ser menor que 100%.
  {:else}Informe um custo positivo e confira os percentuais para ver o preço sugerido.{/if}
</div>
