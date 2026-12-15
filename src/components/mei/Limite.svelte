<script lang="ts">
  import Campo from './Campo.svelte';
  import { moeda, limite } from '../../lib/calc/mei';
  import { TABELA_2026 } from '../../data/legal/2026';
  import { formatarMoeda as real, formatarPercentual } from '../../lib/calc/dinheiro';
  const meses = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
  ];
  const ano = TABELA_2026.ano;
  let abertura = $state(0),
    caminhoneiro = $state(false);
  let receitas = $state<string[]>(meses.map(() => ''));
  const totais = $derived.by(() => {
    let soma = 0;
    return receitas.map((v, i) => {
      if (i >= abertura) soma += moeda(v) ?? NaN;
      return soma;
    });
  });
  const total = $derived(totais[11]!);
  const conta = $derived(limite(caminhoneiro, 12 - abertura, total));
</script>

<div class="campos-mei">
  <label>
    Modalidade<select bind:value={caminhoneiro}>
      <option value={false}>MEI comum</option><option value={true}>MEI Caminhoneiro</option>
    </select>
  </label>
  <label>
    Abertura do MEI<select bind:value={abertura}>
      <option value={0}>Antes de {ano} ou em janeiro</option>
      {#each meses as mes, i}{#if i > 0}<option value={i}>{mes} de {ano}</option>{/if}{/each}
    </select>
  </label>
  <h2>Receita bruta de {ano}</h2>
  <small>Some todas as vendas e serviços de cada mês. Campos vazios valem zero.</small>
  <div class="meses">
    {#each meses as mes, i}{#if i >= abertura}
        <Campo rotulo={mes + ' (R$)'} tipo="moeda" bind:valor={() => receitas[i] ?? '', (valor) => (receitas[i] = valor)} />
      {/if}{/each}
  </div>
</div>
<div class="resumo-mei" aria-live="polite">
  {#if Number.isFinite(total)}
    <h2>
      {conta.saldo < 0
        ? 'Excesso de faturamento'
        : conta.saldo === 0
          ? 'Limite atingido'
          : 'Disponível até dezembro'}
    </h2>
    <strong>{real(Math.abs(conta.saldo))}</strong>
    <p>Faturamento acumulado <b>{real(total)}</b></p>
    <p>Limite de {ano} <b>{real(conta.teto)}</b></p>
    <p>Percentual utilizado <b>{formatarPercentual(total / conta.teto, 2)}</b></p>
    {#if conta.saldo < 0}<small>
        {conta.retroativo
          ? 'Excesso acima de 20%. O desenquadramento pode ser retroativo.'
          : 'Excesso de até 20%. Verifique o recolhimento complementar e o desenquadramento para o próximo ano.'}
        Consulte o Portal do Empreendedor e seu contador.
      </small>{/if}
    <h3>Acumulado por mês</h3>
    {#each meses as mes, i}{#if i >= abertura}
        <div class="barra">
          <span>{mes.slice(0, 3)}</span><progress
            aria-label={mes}
            value={totais[i]}
            max={Math.max(total, conta.teto)}
          ></progress>{real(totais[i]!)}
        </div>
      {/if}{/each}
  {:else}Confira os valores mensais.{/if}
</div>
