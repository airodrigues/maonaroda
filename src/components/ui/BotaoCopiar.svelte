<script lang="ts">
  import { ICONES } from './icones';

  interface Props {
    /** O que vai para a área de transferência. */
    texto: string;
    rotulo?: string;
  }

  let { texto, rotulo = 'Copiar resultado' }: Props = $props();

  let aviso = $state('');
  let temporizador: ReturnType<typeof setTimeout> | undefined;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      aviso = 'Copiado!';
    } catch {
      aviso = 'Não deu para copiar. Selecione o texto e copie à mão.';
    }
    clearTimeout(temporizador);
    temporizador = setTimeout(() => (aviso = ''), 2500);
  }
</script>

<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
  <button type="button" class="botao botao-claro pressionavel" onclick={copiar}>
    {@html aviso === 'Copiado!' ? ICONES.check : ICONES.copiar}
    {rotulo}
  </button>
  <span class="text-sm font-semibold" role="status">{aviso}</span>
</div>
