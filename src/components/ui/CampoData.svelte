<script lang="ts">
  import { dataValida } from '../../lib/calc/datas';

  interface Props {
    id: string;
    rotulo: string;
    /** Data ISO "AAAA-MM-DD" ou null. */
    valor: string | null;
    erro?: string | undefined;
    ajuda?: string | undefined;
    opcional?: boolean;
  }

  let { id, rotulo, valor = $bindable(), erro, ajuda, opcional = false }: Props = $props();

  // O que foi digitado antes de o JavaScript carregar (celular lento) não se perde na hidratação.
  const digitadoAntes =
    typeof document === 'undefined' ? '' : ((document.getElementById(id) as HTMLInputElement | null)?.value ?? '');
  if (digitadoAntes && digitadoAntes !== valor) valor = dataValida(digitadoAntes) ? digitadoAntes : null;

  const descricao = $derived(
    [erro ? `${id}-erro` : '', ajuda ? `${id}-ajuda` : ''].filter(Boolean).join(' ') || undefined,
  );

  function aoMudar(evento: Event & { currentTarget: HTMLInputElement }) {
    const texto = evento.currentTarget.value;
    valor = dataValida(texto) ? texto : null;
  }
</script>

<div class="grid gap-1.5">
  <label for={id} class="font-semibold">
    {rotulo}
    {#if opcional}<span class="font-normal text-suave">(opcional)</span>{/if}
  </label>
  <input
    {id}
    type="date"
    min="1900-01-01"
    max="2100-12-31"
    value={valor ?? ''}
    oninput={aoMudar}
    aria-invalid={erro ? 'true' : undefined}
    aria-describedby={descricao}
    class="valor min-h-11 w-full max-w-60 rounded-campo border-2 border-contorno bg-cartao px-3 text-lg text-texto"
    class:border-erro={!!erro}
  />
  {#if ajuda}<p id="{id}-ajuda" class="text-sm text-suave">{ajuda}</p>{/if}
  {#if erro}<p id="{id}-erro" class="text-sm font-semibold text-erro">{erro}</p>{/if}
</div>
