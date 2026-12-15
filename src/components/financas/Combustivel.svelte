<script lang="ts">
  import Numero from './Numero.svelte';
  import { numero, real, exibir } from '../../lib/financas/numeros';
  import { combustivel } from '../../lib/financas/cotidiano';
  let etanol = $state(''),
    gasolina = $state(''),
    proporcao = $state('70'),
    consumoE = $state('7'),
    consumoG = $state('10'),
    km = $state('1000'),
    detalhado = $state(false);
  const e = $derived(Math.round(numero(etanol, 3) * 1000)),
    g = $derived(Math.round(numero(gasolina, 3) * 1000));
  const rendE = $derived(Math.round(numero(detalhado ? consumoE : proporcao, 2) * 100));
  const rendG = $derived(detalhado ? Math.round(numero(consumoG, 2) * 100) : 10000);
  const distancia = $derived(detalhado ? numero(km, 1) : 0);
  const valido = $derived(
    [e, g, rendE, rendG].every((n) => n > 0 && n <= 100000) && distancia >= 0 && distancia <= 100000,
  );
  const r = $derived(valido ? combustivel(e, g, rendE, rendG, distancia) : null);
</script>

<div class="campos-mei">
  <div class="meses">
    <Numero rotulo="Etanol (R$/l)" bind:valor={etanol} dica="4,00" /><Numero
      rotulo="Gasolina (R$/l)"
      bind:valor={gasolina}
      dica="6,00"
    />
  </div>
  <label>
    Modo de comparação<select bind:value={detalhado}>
      <option value={false}>Rápido</option><option value={true}>Consumo do meu veículo</option>
    </select>
  </label>
  {#if detalhado}
    <div class="meses">
      <Numero rotulo="Etanol (km/l)" bind:valor={consumoE} /><Numero
        rotulo="Gasolina (km/l)"
        bind:valor={consumoG}
      />
    </div>
    <Numero rotulo="Distância mensal (km)" bind:valor={km} />
  {:else}
    <Numero rotulo="Rendimento relativo do etanol (%)" bind:valor={proporcao} />
    <small>Estimativa inicial de 70%. Use o consumo do seu veículo para ver a economia em reais.</small>
  {/if}
</div>
<div class="resumo-mei" aria-live="polite">
  {#if r}
    <h2>Melhor custo por km</h2>
    <strong>{r.escolha}</strong>
    <p>Etanol em relação à gasolina <b>{exibir((e / g) * 100)}%</b></p>
    <p>Preço de equilíbrio do etanol <b>R$ {exibir(r.equilibrio / 1000, 3)}/l</b></p>
    {#if detalhado}
      <p>Etanol por km <b>R$ {exibir(e / (10 * rendE), 4)}</b></p>
      <p>Gasolina por km <b>R$ {exibir(g / (10 * rendG), 4)}</b></p>
      <p>Etanol por mês <b>{real(r.custoE)}</b></p>
      <p>Gasolina por mês <b>{real(r.custoG)}</b></p>
      <p>Economia mensal <b>{real(r.economia)}</b></p>
    {/if}
  {:else}Informe os dois preços positivos com até três casas decimais. Confira o rendimento e a distância.{/if}
</div>
