<script lang="ts">
  let {
    rotulo,
    valor = $bindable(),
    dica = '',
    inteiro = false,
    negativo = false,
  }: { rotulo: string; valor: string; dica?: string; inteiro?: boolean; negativo?: boolean } = $props();
</script>

<div class="campo-numero">
  <label>
    {rotulo}
    <input
      autocomplete="off"
      inputmode={inteiro ? 'numeric' : 'decimal'}
      bind:value={valor}
      placeholder={dica}
      maxlength="16"
      aria-label={rotulo}
    />
  </label>
  {#if negativo}<button
      type="button"
      class="inverter"
      onclick={() => (valor = valor.startsWith('-') ? valor.slice(1) : '-' + valor)}
    >
      Inverter sinal
    </button>{/if}
</div>
