<script lang="ts">
  import { formatarMoeda, type Centavos } from '../../lib/calc/dinheiro';

  interface Props {
    rotulo: string;
    valor: Centavos | string;
    /** Desconto: aparece com sinal de menos. */
    negativo?: boolean;
    /** Explicação curta abaixo do rótulo (faixa, alíquota, regra aplicada). */
    detalhe?: string | undefined;
    /** Item que não entrou na conta (isento, não se aplica): fica apagado. */
    inativa?: boolean;
    /** Selo curto ao lado do rótulo ("estimativa"). */
    selo?: string | undefined;
  }

  let { rotulo, valor, negativo = false, detalhe, inativa = false, selo }: Props = $props();

  // Sinal de menos e cor de desconto só quando há desconto de fato (R$ 0,00 fica neutro).
  const comSinal = $derived(negativo && typeof valor === 'number' && valor > 0);
  const texto = $derived(typeof valor === 'string' ? valor : `${comSinal ? '− ' : ''}${formatarMoeda(valor)}`);
</script>

<div
  class="flex items-baseline justify-between gap-4 border-b border-dashed border-contorno/40 py-2 last:border-b-0"
  class:text-suave={inativa}
>
  <div class="min-w-0">
    <p class="font-medium">
      {rotulo}
      {#if selo}<span class="ml-1 rounded-full border-2 border-contorno bg-realce px-2 py-0.5 text-xs font-bold whitespace-nowrap">{selo}</span>{/if}
    </p>
    {#if detalhe}<p class="text-sm text-suave">{detalhe}</p>{/if}
  </div>
  <p class="valor shrink-0 text-right font-semibold" class:text-erro={comSinal && !inativa}>
    {#if comSinal}<span class="sr-only">menos</span>{/if}
    <span aria-hidden={comSinal ? 'true' : undefined}>{texto}</span>
  </p>
</div>
