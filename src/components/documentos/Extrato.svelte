<script lang="ts">
  import { abrir, exportar, type lerOfx } from '../../lib/documentos/ofx';
  let grupos = $state<ReturnType<typeof lerOfx>>([]),
    erro = $state(''),
    arquivo = $state(''),
    ocupado = $state(false);
  let campo: HTMLInputElement;
  let versao = 0;
  function limpar() {
    versao++;
    grupos = [];
    erro = '';
    arquivo = '';
    campo.value = '';
    ocupado = false;
  }
  async function carregar(lista: FileList | null) {
    const f = lista?.[0],
      total = lista?.length;
    limpar();
    if (!f || total !== 1) {
      erro = 'Escolha um arquivo OFX por vez.';
      return;
    }
    const atual = versao;
    ocupado = true;
    try {
      const lidos = await abrir(f);
      if (atual === versao) {
        grupos = lidos;
        arquivo = f.name;
      }
    } catch (e) {
      if (atual === versao) erro = (e as Error).message;
    } finally {
      if (atual === versao) ocupado = false;
    }
  }
  async function salvar(tipo: 'csv' | 'xlsx') {
    ocupado = true;
    erro = '';
    try {
      await exportar(grupos, tipo);
    } catch {
      erro = 'Falha ao exportar a planilha. Tente um extrato menor.';
    } finally {
      ocupado = false;
    }
  }
</script>

<div class="campos-mei">
  <!-- svelte-ignore a11y_no_static_element_interactions (o campo nativo permite selecionar pelo teclado) -->
  <div
    class="soltar"
    ondragover={(e) => e.preventDefault()}
    ondrop={(e) => {
      e.preventDefault();
      void carregar(e.dataTransfer?.files ?? null);
    }}
  >
    <label>
      Arraste o extrato para cá
      <span class="botao">Escolher arquivo OFX</span><input
        type="file"
        accept=".ofx,application/x-ofx"
        bind:this={campo}
        onchange={() => carregar(campo.files)}
      />
    </label>
    <small>OFX de conta ou cartão · até 5 MB e 20.000 lançamentos.</small>
  </div>
  {#if arquivo}<b class="arquivo">{arquivo}</b>{/if}
  {#if grupos.length}
    <div class="acoes">
      <button class="botao" disabled={ocupado} onclick={() => salvar('xlsx')}>Excel</button><button
        class="botao botao-claro"
        disabled={ocupado}
        onclick={() => salvar('csv')}
      >
        CSV
      </button>
    </div>
    <small>
      O arquivo inclui todos os lançamentos, inclusive possíveis duplicatas. Conta e moeda ficam em colunas
      próprias.
    </small>
  {/if}
  <button class="botao botao-claro" onclick={limpar}>Limpar dados</button>
  {#if erro}<p role="alert">{erro}</p>{/if}
  <small>Seu extrato fica no navegador. Nenhum arquivo é enviado ou salvo no site.</small>
</div>
<div class="resumo-mei">
  <h2>Resumo do extrato</h2>
  <div role="status">
    {ocupado
      ? 'Processando…'
      : grupos.length
        ? grupos.length + ' extrato(s) lido(s)'
        : 'Escolha seu OFX para conferir entradas, saídas e movimentações antes de baixar.'}
  </div>
  {#each grupos as grupo}
    {@const moeda = new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: grupo.moeda,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}
    <h3>{grupo.conta} · {grupo.moeda}</h3>
    <p>Entradas<b>{moeda.format(grupo.entradas / 100)}</b></p>
    <p>Saídas<b>{moeda.format(grupo.saidas / 100)}</b></p>
    <p>Resultado do período<b>{moeda.format((grupo.entradas - grupo.saidas) / 100)}</b></p>
    <p>Movimentações<b>{grupo.itens.length}</b></p>
    {#if grupo.itens.some((t) => t.repetido)}<b>Há possíveis duplicatas. Confira as linhas marcadas.</b>{/if}
    <!-- svelte-ignore a11y_no_noninteractive_tabindex (região rolável acessível pelo teclado) -->
    <div class="rolagem" role="region" aria-label="Prévia dos lançamentos" tabindex="0">
      {#each grupo.itens.slice(0, 100) as t}
        <p>
          <span>{t.data} · {t.descricao} {t.repetido ? '(possível duplicata)' : ''}</span><b>
            {moeda.format(t.valor / 100)}
          </b>
        </p>
      {/each}
    </div>
    {#if grupo.itens.length > 100}<small>Prévia dos primeiros 100 lançamentos.</small>{/if}
  {/each}
</div>
