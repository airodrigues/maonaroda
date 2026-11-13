<script lang="ts">
  import { ICONES } from './icones';

  interface Props {
    id: string;
    rotulo: string;
    valor: boolean;
    ajuda?: string | undefined;
  }

  let { id, rotulo, valor = $bindable(), ajuda }: Props = $props();
</script>

<!-- A caixa nativa fica transparente sobre o rótulo inteiro: o toque cai nela, numa área de 44 px. -->
<div class="grid gap-1">
  <label data-alvo for={id} class="relative flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
    <input {id} type="checkbox" bind:checked={valor} aria-describedby={ajuda ? `${id}-ajuda` : undefined} class="peer absolute inset-0 m-0 h-full w-full cursor-pointer opacity-0" />
    <span
      class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-contorno bg-cartao text-transparent shadow-dura-sm peer-checked:border-tinta peer-checked:bg-marca peer-checked:text-tinta peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-contorno"
      aria-hidden="true"
    >
      {@html ICONES.check}
    </span>
    {rotulo}
  </label>
  {#if ajuda}<p id="{id}-ajuda" class="pl-10 text-sm text-suave">{ajuda}</p>{/if}
</div>
