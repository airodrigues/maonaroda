<script lang="ts">
  import { dias } from '../../lib/financas/cotidiano';
  import { formatarData, dataValida } from '../../lib/calc/datas';
  import { calendario } from '../../data/legal/2026';
  let inicio = $state(''),
    fim = $state(''),
    primeiro = $state(false),
    ultimo = $state(true),
    sabado = $state(false),
    data = $state(''),
    locais = $state<string[]>([]);
  const anos = Object.keys(calendario.paixao);
  const de = anos[0] + '-01-01',
    ate = anos.at(-1) + '-12-31';
  const valido = $derived(
    dataValida(inicio) && dataValida(fim) && inicio <= fim && inicio >= de && fim <= ate,
  );
  const resultado = $derived(valido ? dias(inicio, fim, primeiro, ultimo, locais, sabado) : null);
</script>

<div class="campos-mei">
  <label>Data inicial<input type="date" min={de} max={ate} bind:value={inicio} /></label>
  <label>Data final<input type="date" min={inicio || de} max={ate} bind:value={fim} /></label>
  <label class="marcar"><input type="checkbox" bind:checked={primeiro} />Contar a data inicial</label>
  <label class="marcar"><input type="checkbox" bind:checked={ultimo} />Contar a data final</label>
  <label class="marcar"><input type="checkbox" bind:checked={sabado} />Sábado é dia útil</label>
  <label>Feriado local ou folga<input type="date" min={de} max={ate} bind:value={data} /></label>
  <button
    class="botao botao-claro"
    disabled={!dataValida(data) || data < de || data > ate || locais.includes(data)}
    onclick={() => {
      locais.push(data);
      data = '';
    }}
  >
    Adicionar data
  </button>
  {#each locais as dia, i}<button class="botao botao-claro" onclick={() => locais.splice(i, 1)}>
      Remover {formatarData(dia)}
    </button>{/each}
</div>
<div class="resumo-mei" aria-live="polite">
  {#if resultado}
    <h2>Dias úteis</h2>
    <strong>{resultado.uteis}</strong>
    <p>Dias corridos <b>{resultado.corridos}</b></p>
    <p>Descanso semanal <b>{resultado.descanso}</b></p>
    <p>Feriados e folgas descontados <b>{resultado.feriados.length}</b></p>
    {#each resultado.feriados as dia}<small>{formatarData(dia.data)} · {dia.nome}</small>{/each}
    {#if fim > '2026-12-31'}<small>
        Datas futuras projetadas conforme o calendário atual. Confirme mudanças locais.
      </small>{/if}
  {:else}Escolha datas em ordem entre {anos[0]} e {anos.at(-1)}.{/if}
  <small>
    Inclui a Sexta-feira da Paixão. Adicione pontos facultativos e feriados locais que se aplicam ao seu
    calendário.
  </small>
</div>
