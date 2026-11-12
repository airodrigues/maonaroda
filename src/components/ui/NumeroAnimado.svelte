<script lang="ts">
  import { untrack } from 'svelte';
  import { formatarMoeda, type Centavos } from '../../lib/calc/dinheiro';

  interface Props {
    valor: Centavos;
  }

  let { valor }: Props = $props();

  const DURACAO_MS = 400;
  let exibido = $state(valor);

  // Conta do número exibido até o novo valor. O leitor de tela recebe só o valor final
  // (texto escondido abaixo), nunca os números intermediários.
  $effect(() => {
    const destino = valor;
    const origem = untrack(() => exibido);
    const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (semMovimento || origem === destino) {
      exibido = destino;
      return;
    }
    const inicio = performance.now();
    let quadro = requestAnimationFrame(function passo(agora) {
      const t = Math.min(1, (agora - inicio) / DURACAO_MS);
      const suave = 1 - (1 - t) ** 3;
      exibido = t === 1 ? destino : Math.round(origem + (destino - origem) * suave);
      if (t < 1) quadro = requestAnimationFrame(passo);
    });
    return () => cancelAnimationFrame(quadro);
  });
</script>

<span class="valor" aria-hidden="true">{formatarMoeda(exibido)}</span><span class="sr-only">{formatarMoeda(valor)}</span>
