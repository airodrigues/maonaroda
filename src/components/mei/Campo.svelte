<script lang="ts">
  import { moeda, percentual } from '../../lib/calc/mei';
  let {
    rotulo,
    valor = $bindable(),
    tipo = 'texto',
    dica = '',
    maximo = 100,
  }: {
    rotulo: string;
    valor: string;
    tipo?: 'texto' | 'moeda' | 'taxa' | 'telefone';
    dica?: string;
    maximo?: number;
  } = $props();
  const erro = $derived(
    tipo === 'moeda' && moeda(valor) === null
      ? 'Use um valor de até R$ 10 milhões com até duas casas decimais.'
      : tipo === 'taxa' && percentual(valor) === null
        ? 'Informe de 0 a 100 com até quatro casas decimais.'
        : '',
  );
</script>

<label>
  {rotulo}
  <input
    bind:value={valor}
    aria-label={rotulo}
    aria-invalid={!!erro}
    autocomplete="off"
    maxlength={maximo}
    inputmode={tipo === 'texto' ? 'text' : tipo === 'telefone' ? 'tel' : 'decimal'}
    placeholder={dica || (tipo === 'moeda' ? '0,00' : tipo === 'taxa' ? '0' : '')}
  />
  {#if erro}<small class="text-erro">{erro}</small>{/if}
</label>
