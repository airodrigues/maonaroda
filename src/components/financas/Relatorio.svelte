<script lang="ts">
  import type { Relatorio } from '../../lib/financas/exportar';
  import { real } from '../../lib/financas/numeros';
  let { dados }: { dados: Relatorio } = $props();
  let ocupado = $state(false),
    erro = $state(''),
    posicao = $state(0);
  const linhas = $derived(dados.linhas);
  const indice = $derived(Math.min(posicao, linhas.length - 1));
  const saldo = $derived(linhas[indice]!.at(-1)!);
  const maximo = $derived(Math.max(1, ...linhas.map((l) => l.at(-1)!)));
  async function exportar(tipo: 'pdf' | 'xlsx') {
    const atual = dados;
    ocupado = true;
    erro = '';
    try {
      const { gerarArquivo } = await import('../../lib/financas/exportar');
      await gerarArquivo(atual, tipo);
    } catch {
      erro = 'Não foi possível gerar o arquivo. Tente novamente.';
    } finally {
      ocupado = false;
    }
  }
</script>

<div class="relatorio">
  <h2>{dados.titulo}</h2>
  <small>{dados.descricao}</small>
  <div class="grafico" aria-hidden="true">
    {#each linhas as linha, i}<span
        class:selecionado={i === indice}
        style:height={Math.max(0.7, (100 * linha.at(-1)!) / maximo) + '%'}
      ></span>{/each}
  </div>
  <label>
    Saldo no mês {indice + 1} · {real(saldo)}
    <input
      type="range"
      min="0"
      max={linhas.length - 1}
      value={indice}
      oninput={(e) => (posicao = Number(e.currentTarget.value))}
    />
  </label>
  <div class="acoes">
    <button class="botao" disabled={ocupado} onclick={() => exportar('pdf')}>Baixar PDF</button>
    <button class="botao botao-claro" disabled={ocupado} onclick={() => exportar('xlsx')}>
      Baixar Excel
    </button>
  </div>
  {#if erro}<span role="alert">{erro}</span>{/if}
  <!-- svelte-ignore a11y_no_noninteractive_tabindex (A tabela precisa de foco para rolar pelo teclado.) -->
  <div class="rolagem" tabindex="0" role="region" aria-label="Tabela mensal">
    <table>
      <thead>
        <tr>
          {#each dados.colunas as coluna}<th scope="col">{coluna}</th>{/each}
        </tr>
      </thead>
      <tbody>
        {#each linhas as linha, i}<tr class:selecionado={i === indice}>
            {#each linha as valor, j}<td>{j ? real(valor) : valor}</td>{/each}
          </tr>{/each}
      </tbody>
    </table>
  </div>
</div>
