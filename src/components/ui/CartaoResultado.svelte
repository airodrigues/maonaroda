<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { Centavos } from '../../lib/calc/dinheiro';
  import NumeroAnimado from './NumeroAnimado.svelte';

  interface Props {
    rotulo: string;
    valor: Centavos;
    children?: Snippet;
  }

  let { rotulo, valor, children }: Props = $props();
</script>

<div class="cartao overflow-hidden">
  <div class="sobre-cor border-b-2 border-tinta bg-marca p-4 sm:p-5" aria-live="polite" aria-atomic="true">
    <p class="font-semibold">{rotulo}</p>
    <p class="font-titulo text-4xl leading-tight font-extrabold sm:text-5xl"><NumeroAnimado {valor} /></p>
  </div>
  {#if children}
    <div class="grid gap-1 p-4 sm:p-5">{@render children()}</div>
  {/if}
</div>
