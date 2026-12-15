<script lang="ts">
  import Campo from './Campo.svelte';
  import { moeda, percentual, retencoes } from '../../lib/calc/mei';
  import { formatarMoeda as real } from '../../lib/calc/dinheiro';
  let bruto = $state('');
  let itens = $state(
    ['IRRF', 'PIS', 'Cofins', 'CSLL', 'INSS', 'ISS'].map((nome) => ({
      nome,
      ativo: false,
      taxa: '',
      base: '',
    })),
  );
  const valor = $derived(moeda(bruto));
  const ativos = $derived(itens.filter((i) => i.ativo));
  const conta = $derived.by(() => {
    if (!valor) return null;
    const entradas = [];
    for (const item of ativos) {
      const base = item.base.trim() ? moeda(item.base) : valor;
      const taxa = percentual(item.taxa);
      if (!base || !taxa) return null;
      entradas.push({ base, taxa });
    }
    return retencoes(valor, entradas);
  });
</script>

<div class="campos-mei">
  <Campo rotulo="Valor bruto da nota (R$)" tipo="moeda" bind:valor={bruto} />
  <h2>Retenções aplicáveis</h2>
  <small>
    Marque apenas as retenções confirmadas para seu serviço e regime. Se deixar a base vazia, usamos o valor
    bruto.
  </small>
  {#each itens as item}
    <div>
      <label class="marcar"><input type="checkbox" bind:checked={item.ativo} />{item.nome}</label>
      {#if item.ativo}<div class="meses">
          <Campo
            rotulo={'Base de ' + item.nome + ' (R$)'}
            bind:valor={item.base}
            tipo="moeda"
            dica="Total da nota"
          />
          <Campo rotulo={'Alíquota de ' + item.nome + ' (%)'} bind:valor={item.taxa} tipo="taxa" />
        </div>{/if}
    </div>
  {/each}
</div>
<div class="resumo-mei" aria-live="polite">
  {#if conta}
    <h2>Líquido a receber</h2>
    <strong>{real(conta.liquido)}</strong>
    {#each ativos as item, i}<p>{item.nome}<b>{real(conta.valores[i]!)}</b></p>{:else}<small>
        Nenhuma retenção selecionada.
      </small>{/each}
    <p>Total retido <b>{real(conta.total)}</b></p>
  {:else if valor}Preencha as alíquotas selecionadas com valores positivos. As bases e a soma das retenções
    não podem superar a nota.
  {:else}Informe o valor bruto para simular o recebimento.{/if}
</div>
