<script lang="ts">
  import { onMount } from 'svelte';
  import { ICONES } from './icones';

  interface Props {
    id: string;
    rotulo: string;
    valor: number | null;
    min: number;
    max: number;
    erro?: string | undefined;
    ajuda?: string | undefined;
  }

  let { id, rotulo, valor = $bindable(), min, max, erro, ajuda }: Props = $props();

  const limitar = (n: number) => Math.min(max, Math.max(min, n));

  // O que foi digitado antes de o JavaScript carregar (celular lento) não se perde na hidratação.
  let campo: HTMLInputElement | undefined;
  const digitadoAntes =
    typeof document === 'undefined' ? '' : ((document.getElementById(id) as HTMLInputElement | null)?.value ?? '');
  if (digitadoAntes !== '' && digitadoAntes !== String(valor ?? '')) {
    const digitos = digitadoAntes.replace(/\D/g, '').slice(0, 9);
    valor = digitos === '' ? null : limitar(Number(digitos));
  }
  onMount(() => {
    if (campo) campo.value = valor === null ? '' : String(valor);
  });
  const atual = $derived(valor ?? min);
  const descricao = $derived(
    [erro ? `${id}-erro` : '', ajuda ? `${id}-ajuda` : ''].filter(Boolean).join(' ') || undefined,
  );

  // Só dígitos; acima do máximo já trava no máximo. O mínimo é aplicado ao sair do campo,
  // para não atrapalhar quem está apagando para digitar outro número.
  function aoDigitar(evento: Event & { currentTarget: HTMLInputElement }) {
    const digitos = evento.currentTarget.value.replace(/\D/g, '').slice(0, 9);
    valor = digitos === '' ? null : Math.min(max, Number(digitos));
    evento.currentTarget.value = valor === null ? '' : String(valor);
  }

  function aoSair() {
    if (valor !== null) valor = limitar(valor);
  }
</script>

<div class="grid gap-1.5">
  <label for={id} class="font-semibold">{rotulo}</label>
  <div class="flex items-stretch gap-2">
    <button
      type="button"
      class="botao botao-claro pressionavel w-11 shrink-0 p-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:transform-none"
      aria-label="Diminuir {rotulo}"
      aria-controls={id}
      disabled={atual <= min}
      onclick={() => (valor = limitar(atual - 1))}
    >
      {@html ICONES.menos}
    </button>
    <input
      bind:this={campo}
      {id}
      type="text"
      inputmode="numeric"
      autocomplete="off"
      value={valor === null ? '' : String(valor)}
      oninput={aoDigitar}
      onblur={aoSair}
      aria-invalid={erro ? 'true' : undefined}
      aria-describedby={descricao}
      class="valor min-h-11 w-20 min-w-0 rounded-campo border-2 border-contorno bg-cartao px-3 text-center text-lg text-texto"
      class:border-erro={!!erro}
    />
    <button
      type="button"
      class="botao botao-claro pressionavel w-11 shrink-0 p-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:transform-none"
      aria-label="Aumentar {rotulo}"
      aria-controls={id}
      disabled={atual >= max}
      onclick={() => (valor = limitar(atual + 1))}
    >
      {@html ICONES.mais}
    </button>
  </div>
  {#if ajuda}<p id="{id}-ajuda" class="text-sm text-suave">{ajuda}</p>{/if}
  {#if erro}<p id="{id}-erro" class="text-sm font-semibold text-erro">{erro}</p>{/if}
</div>
