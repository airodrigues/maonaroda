<script lang="ts">
  import Numero from './Numero.svelte';
  import { numero, exibir } from '../../lib/financas/numeros';
  import { porcentagens } from '../../lib/financas/cotidiano';
  let modo = $state('parte'),
    base = $state(''),
    outro = $state('');
  const a = $derived(numero(base)),
    b = $derived(numero(outro));
  const percentual = $derived(modo === 'variacao' || modo === 'inversa');
  const valor = $derived(porcentagens(modo, a, b));
</script>

<div class="campos-mei">
  <label>
    O que deseja calcular?<select bind:value={modo}>
      <option value="parte">Porcentagem de um valor</option><option value="inversa">
        Quanto uma parte representa do total
      </option>
      <option value="aumento">Aumento</option><option value="desconto">Desconto</option><option
        value="variacao"
      >
        Variação entre valores
      </option>
    </select>
  </label>
  <Numero rotulo={modo === 'inversa' ? 'Total' : 'Valor inicial'} bind:valor={base} />
  <Numero
    rotulo={modo === 'variacao' ? 'Valor final' : modo === 'inversa' ? 'Parte' : 'Percentual (%)'}
    bind:valor={outro}
  />
</div>
<div class="resumo-mei" aria-live="polite">
  {#if !Number.isFinite(a + b) || a < 0 || b < 0 || a > 1e12 || b > 1e12}Informe dois números de 0 a um
    trilhão com até seis casas decimais.
  {:else if valor === null}A base precisa ser maior que zero.
  {:else if modo === 'desconto' && b > 100}O desconto máximo é de 100%.
  {:else}
    <h2>{percentual ? 'Percentual' : 'Resultado'}</h2>
    <strong>{exibir(valor, 6)}{percentual ? '%' : ''}</strong>
    {#if modo === 'desconto' || modo === 'aumento'}<p>
        Diferença <b>{exibir(Math.abs(valor - a), 6)}</b>
      </p>{/if}
    {#if modo === 'variacao'}<p>Diferença <b>{exibir(b - a, 6)}</b></p>{/if}
  {/if}
</div>
