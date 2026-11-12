<script lang="ts">
  import { ICONES } from './icones';

  interface Props {
    url: string;
    titulo: string;
  }

  let { url, titulo }: Props = $props();

  let aviso = $state('');
  let temporizador: ReturnType<typeof setTimeout> | undefined;

  function avisar(texto: string) {
    aviso = texto;
    clearTimeout(temporizador);
    temporizador = setTimeout(() => (aviso = ''), 2500);
  }

  // No celular abre o menu de compartilhar do sistema; no computador copia o link.
  async function compartilhar() {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: titulo, url });
        return;
      } catch (erro) {
        // Fechar o menu sem escolher nada não é erro.
        if (erro instanceof DOMException && erro.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      avisar('Link copiado!');
    } catch {
      avisar('Não deu para copiar o link.');
    }
  }
</script>

<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
  <button type="button" class="botao botao-claro pressionavel" onclick={compartilhar}>
    {@html ICONES.compartilhar}
    Compartilhar
  </button>
  <span class="text-sm font-semibold" role="status">{aviso}</span>
</div>
