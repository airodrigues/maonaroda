<script lang="ts">
  import Numero from './Numero.svelte';
  import { numero, inteiro, real, exibir } from '../../lib/financas/numeros';
  import { energia } from '../../lib/financas/cotidiano';
  const novo = () => ({ nome: '', potencia: '', quantidade: '1', horas: '1', minutos: '0', dias: '30' });
  let aparelhos = $state([novo()]),
    tarifa = $state('');
  const preco = $derived(Math.round(numero(tarifa) * 1e6));
  const itens = $derived(
    aparelhos.map((a, i) => {
      const watts = numero(a.potencia, 2),
        tempo = inteiro(a.horas, 24) * 60 + inteiro(a.minutos, 59);
      const quantidade = inteiro(a.quantidade, 1000, 1),
        dias = inteiro(a.dias, 31, 1);
      if (!(
        watts > 0 &&
        watts <= 100000 &&
        tempo <= 1440 &&
        tempo > 0 &&
        quantidade &&
        dias &&
        preco > 0 &&
        preco <= 100000000
      ))
        return null;
      return {
        nome: a.nome.trim() || 'Aparelho ' + (i + 1),
        ...energia(watts, quantidade, tempo, dias, preco),
      };
    }),
  );
</script>

<div class="campos-mei">
  <Numero rotulo="Tarifa da sua conta (R$/kWh)" bind:valor={tarifa} dica="0,850000" />
  {#each aparelhos as a, i}
    <fieldset>
      <legend>Aparelho {i + 1}</legend>
      <label>Nome (opcional)<input bind:value={a.nome} maxlength="48" placeholder="Ex.: ventilador" /></label>
      <div class="meses">
        <Numero rotulo="Potência (W)" bind:valor={a.potencia} /><Numero
          rotulo="Quantidade"
          inteiro
          bind:valor={a.quantidade}
        />
        <Numero rotulo="Horas por dia" inteiro bind:valor={a.horas} /><Numero
          rotulo="Minutos extras"
          inteiro
          bind:valor={a.minutos}
        />
        <Numero rotulo="Dias no mês" inteiro bind:valor={a.dias} />
      </div>
      {#if aparelhos.length > 1}<button class="botao botao-claro" onclick={() => aparelhos.splice(i, 1)}>
          Remover aparelho {i + 1}
        </button>{/if}
    </fieldset>
  {/each}
  <button class="botao" onclick={() => aparelhos.push(novo())}>Adicionar aparelho</button>
</div>
<div class="resumo-mei" aria-live="polite">
  {#if itens.every((i) => i !== null)}
    <h2>Custo estimado no mês</h2>
    <strong>{real(itens.reduce((s, i) => s + i.custo, 0))}</strong>
    <p>
      Consumo total <b>
        {exibir(
          itens.reduce((s, i) => s + i.kwh, 0),
          4,
        )} kWh
      </b>
    </p>
    {#each itens as i}<p>{i.nome} · {exibir(i.kwh, 4)} kWh <b>{real(i.custo)}</b></p>{/each}
  {:else}Informe tarifa, potência e quantidade positivas. Use de 1 a 31 dias, até 24 horas por dia e de 0 a 59
    minutos extras.{/if}
</div>
