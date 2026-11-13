<script lang="ts">
  import { onMount } from 'svelte';
  import { excedeMaximo, parseMoeda, type Centavos } from '../../lib/calc/dinheiro';

  interface Props {
    id: string;
    rotulo: string;
    valor: Centavos | null;
    erro?: string | undefined;
    ajuda?: string | undefined;
    opcional?: boolean;
  }

  let { id, rotulo, valor = $bindable(), erro, ajuda, opcional = false }: Props = $props();

  const formato = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const formatar = (centavos: Centavos) => formato.format(centavos / 100);

  // O que foi digitado antes de o JavaScript carregar (celular lento) não se perde na hidratação.
  const digitadoAntes =
    typeof document === 'undefined' ? '' : ((document.getElementById(id) as HTMLInputElement | null)?.value ?? '');
  let texto = $state(digitadoAntes || (valor === null ? '' : formatar(valor)));
  if (digitadoAntes) valor = parseMoeda(digitadoAntes);

  // Valor trocado por fora (link compartilhado, botão de limpar): o texto acompanha.
  $effect(() => {
    if (valor !== parseMoeda(texto)) texto = valor === null ? '' : formatar(valor);
  });

  const acimaDoLimite = $derived(excedeMaximo(texto));
  const mensagem = $derived(acimaDoLimite ? 'Valor acima do limite de R$ 10 milhões' : erro);
  const descricao = $derived(
    [mensagem ? `${id}-erro` : '', ajuda ? `${id}-ajuda` : ''].filter(Boolean).join(' ') || undefined,
  );

  function aoDigitar(evento: Event & { currentTarget: HTMLInputElement }) {
    texto = evento.currentTarget.value;
    valor = parseMoeda(texto);
  }

  function aoSair() {
    if (valor !== null) texto = formatar(valor);
    else if (!acimaDoLimite) texto = '';
  }

  // Quem digitou e saiu do campo antes de o JavaScript carregar também vê o valor formatado.
  onMount(() => {
    if (digitadoAntes && document.activeElement?.id !== id) aoSair();
  });
</script>

<div class="grid gap-1.5">
  <label for={id} class="font-semibold">
    {rotulo}
    {#if opcional}<span class="font-normal text-suave">(opcional)</span>{/if}
  </label>
  <div
    class="flex min-h-11 items-stretch overflow-hidden rounded-campo border-2 border-contorno bg-cartao focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-contorno"
    class:border-erro={!!mensagem}
  >
    <span class="flex items-center border-r-2 border-contorno bg-realce px-3 font-semibold" aria-hidden="true">R$</span>
    <input
      {id}
      type="text"
      inputmode="decimal"
      autocomplete="off"
      value={texto}
      oninput={aoDigitar}
      onblur={aoSair}
      aria-invalid={mensagem ? 'true' : undefined}
      aria-describedby={descricao}
      class="valor min-h-11 w-full min-w-0 bg-transparent px-3 text-lg text-texto outline-none"
    />
  </div>
  {#if ajuda}<p id="{id}-ajuda" class="text-sm text-suave">{ajuda}</p>{/if}
  {#if mensagem}<p id="{id}-erro" class="text-sm font-semibold text-erro">{mensagem}</p>{/if}
</div>
