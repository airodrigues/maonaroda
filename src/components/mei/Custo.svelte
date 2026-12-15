<script lang="ts">
  import Campo from './Campo.svelte';
  import { moeda, custo } from '../../lib/calc/mei';
  import { TABELA_2026 } from '../../data/legal/2026';
  import { formatarMoeda as real } from '../../lib/calc/dinheiro';
  let salario = $state(''),
    piso = $state(''),
    beneficios = $state('');
  const valor = $derived(moeda(salario));
  const referencia = $derived(piso.trim() ? moeda(piso) : TABELA_2026.salarioMinimo);
  const extras = $derived(moeda(beneficios));
  const conta = $derived(valor && referencia && extras !== null ? custo(valor, extras) : null);
</script>

<div class="campos-mei">
  <h2>Contratação pelo MEI</h2>
  <Campo rotulo="Salário mensal bruto (R$)" tipo="moeda" bind:valor={salario} />
  <Campo rotulo="Piso da categoria (R$)" tipo="moeda" bind:valor={piso} dica="Opcional" />
  <Campo rotulo="Benefícios mensais pagos pela empresa (R$)" tipo="moeda" bind:valor={beneficios} />
  <small>
    Considere um empregado por todo o ano, com salário fixo, férias de 30 dias e benefícios sem incidência de
    encargos.
  </small>
</div>
<div class="resumo-mei" aria-live="polite">
  {#if conta && valor}
    <h2>Custo médio por mês</h2>
    <strong>{real(conta.media)}</strong>
    {#if valor !== referencia}<small>
        Confira se o salário corresponde ao mínimo ou ao piso aplicável. Referência usada para comparação: {real(
          referencia!,
        )}.
      </small>{/if}
    <p>Salário bruto <b>{real(valor)}</b></p>
    <p>INSS do empregador <b>{real(conta.patronal)}</b></p>
    <p>FGTS mensal <b>{real(conta.fgts)}</b></p>
    <p>Benefícios <b>{real(extras!)}</b></p>
    <p>Mês comum <b>{real(conta.mensal)}</b></p>
    <p>13º no ano <b>{real(valor)}</b></p>
    <p>Terço de férias <b>{real(conta.terco)}</b></p>
    <p>Encargos sobre os adicionais <b>{real(conta.encargosExtras)}</b></p>
    <p>Total anual <b>{real(conta.anual)}</b></p>
  {:else}Informe o salário e confira os valores para estimar o custo anual.{/if}
</div>
