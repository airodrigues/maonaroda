<script lang="ts">
  import { ICONES } from './icones';

  interface Opcao {
    valor: string;
    rotulo: string;
  }

  interface Props {
    id: string;
    rotulo: string;
    valor: string;
    opcoes: readonly Opcao[];
  }

  let { id, rotulo, valor = $bindable(), opcoes }: Props = $props();
</script>

<!-- Cada rádio nativo fica transparente sobre a sua opção inteira: o toque cai nele, numa área de 44 px. -->
<fieldset {id} class="grid gap-1.5">
  <legend class="mb-1.5 font-semibold">{rotulo}</legend>
  <div class="flex flex-wrap gap-2">
    {#each opcoes as opcao (opcao.valor)}
      <label
        data-alvo
        class="group pressionavel relative flex min-h-11 gap-1.5 cursor-pointer items-center rounded-campo border-2 border-contorno bg-cartao px-3.5 py-2 font-semibold shadow-dura-sm has-checked:border-tinta has-checked:bg-marca has-checked:text-tinta has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-contorno"
      >
        <input type="radio" name={id} value={opcao.valor} bind:group={valor} class="absolute -inset-0.5 m-0 cursor-pointer opacity-0" />
        <span class="hidden group-has-checked:inline">{@html ICONES.check}</span>
        {opcao.rotulo}
      </label>
    {/each}
  </div>
</fieldset>
