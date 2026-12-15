<script lang="ts">
  import { formatar, gerar, limpar, validar } from '../../lib/documentos/documentos';
  import { regras } from '../../lib/documentos/estadual';
  import { baixar, csv } from '../../lib/documentos/ofx';
  let { tipo, nome }: { tipo: string; nome: string } = $props();
  let modo = $state('Gerar'),
    operacao = $state('gerar'),
    entrada = $state(''),
    uf = $state('SP'),
    alfa = $state(false),
    mascara = $state(true),
    quantidade = $state(10);
  let lote = $derived(modo === 'Em lote');
  let criando = $derived(lote ? operacao === 'gerar' : modo === 'Gerar');
  let erro = $state(''),
    aviso = $state('');
  let itens = $state<{ linha: number; numero: string; valido: boolean }[]>([]);
  let dados = $derived(
    itens.map((r) => ({
      ...r,
      numero: r.valido && mascara ? formatar(tipo, r.numero, uf) : r.numero,
      ...(tipo === 'inscricao-estadual' ? { uf } : {}),
    })),
  );
  let validos = $derived(itens.filter((r) => r.valido).length);
  function zerar() {
    itens = [];
    erro = '';
    aviso = '';
  }
  function apagar() {
    zerar();
    entrada = '';
    quantidade = 10;
  }
  function executar() {
    zerar();
    try {
      const lista = criando ? gerar(tipo, lote ? quantidade : 1, uf, alfa) : entrada.split(/\r?\n/);
      if (lista.length > 1000) throw Error('Use até 1.000 linhas.');
      if (!criando && !entrada.trim()) throw Error('Digite um número para conferir.');
      itens = lista
        .map((v, i) => {
          const valido = validar(tipo, v, uf);
          return { linha: i + 1, numero: valido ? limpar(v) : v.trim(), valido };
        })
        .filter((r) => r.numero);
    } catch (e) {
      erro = (e as Error).message;
    }
  }
  async function copiar() {
    try {
      await navigator.clipboard.writeText(dados.map((r) => r.numero).join('\n'));
      aviso = 'Copiado.';
    } catch {
      aviso = 'Selecione os números e copie manualmente.';
    }
  }
  function salvar(formato: string) {
    const json = formato === 'json';
    const texto = json
      ? JSON.stringify(dados, null, 2)
      : csv([
          ['Linha', 'Número', 'Válido', 'UF'],
          ...dados.map((r) => [String(r.linha), r.numero, r.valido ? 'Sim' : 'Não', r.uf ?? '']),
        ]);
    baixar(
      new Blob([texto], { type: json ? 'application/json' : 'text/csv;charset=utf-8' }),
      tipo + '.' + formato,
    );
  }
</script>

<div class="campos-mei">
  <div class="acoes" role="group" aria-label="Modo">
    {#each ['Gerar', 'Validar', 'Em lote'] as m}
      <button
        class="botao"
        class:botao-claro={modo !== m}
        aria-pressed={modo === m}
        onclick={() => {
          modo = m;
          apagar();
        }}
      >
        {m}
      </button>
    {/each}
  </div>
  {#if lote}
    <label>
      Operação<select bind:value={operacao} onchange={apagar}>
        <option value="gerar">Gerar números</option><option value="validar">Validar números</option>
      </select>
    </label>
  {/if}
  {#if tipo === 'inscricao-estadual'}
    <label>
      Estado (UF)<select bind:value={uf} onchange={zerar}>
        {#each Object.keys(regras) as sigla}<option>{sigla}</option>{/each}
      </select>
    </label>
  {/if}
  {#if criando}
    {#if tipo === 'cnpj'}
      <label>
        Formato do CNPJ<select bind:value={alfa} onchange={zerar}>
          <option value={false}>Numérico</option><option value={true}>Alfanumérico</option>
        </select>
      </label>
    {/if}
    {#if lote}<label>
        Quantidade<input
          type="number"
          min="1"
          max="1000"
          inputmode="numeric"
          bind:value={quantidade}
          oninput={zerar}
        /><small>De 1 a 1.000 números diferentes.</small>
      </label>
    {:else}<h2>Gerar {nome} para testes</h2>{/if}
  {:else if lote}
    <label>
      Um número por linha<textarea
        rows="5"
        maxlength="60000"
        spellcheck="false"
        autocomplete="off"
        bind:value={entrada}
        oninput={zerar}></textarea><small>Até 1.000 linhas, com ou sem pontuação.</small>
    </label>
  {:else}
    <label>
      Número de {nome}<input
        inputmode={tipo === 'cnpj' || tipo === 'inscricao-estadual' ? 'text' : 'numeric'}
        autocomplete="off"
        spellcheck="false"
        maxlength="48"
        placeholder="Digite ou cole aqui"
        bind:value={entrada}
        oninput={zerar}
        onkeydown={(e) => {
          if (e.key === 'Enter') executar();
        }}
      />
    </label>
  {/if}
  <label class="marcar">
    <input type="checkbox" bind:checked={mascara} onchange={() => (aviso = '')} /> Mostrar com pontuação
  </label>
  <button class="botao pressionavel" onclick={executar}>
    {criando ? 'Gerar' : 'Validar'}
    {lote ? 'lote' : nome}
  </button>
  <button class="botao botao-claro" onclick={apagar}>Limpar dados</button>
  {#if erro}<p role="alert">{erro}</p>{/if}
  <small>
    O processamento fica no navegador. Números gerados são para testes e podem coincidir com cadastros reais.
  </small>
</div>
<div class="resumo-mei">
  <h2>{criando ? 'Números de teste' : 'Conferência'}</h2>
  <div aria-live="polite">
    {#if !dados.length}
      {criando
        ? 'Gere um número para copiar ou escolha “Em lote” para criar uma lista.'
        : 'Confira a estrutura e os dígitos verificadores do número.'}
    {:else if lote}
      <strong>{validos} válidos</strong> · {dados.length - validos} inválidos
    {:else}
      <strong>{dados[0]?.numero}</strong>
      <div>{dados[0]?.valido ? 'Dígitos conferem' : 'Número inválido. Confira o formato e os dígitos.'}</div>
    {/if}
  </div>
  {#if lote && dados.length}
    <!-- svelte-ignore a11y_no_noninteractive_tabindex (região rolável acessível pelo teclado) -->
    <div class="rolagem" tabindex="0" role="region" aria-label="Resultados por linha">
      {#each dados as item}<p>
          {item.linha}. {item.numero}<b>{item.valido ? 'Válido' : 'Inválido'}</b>
        </p>{/each}
    </div>
  {/if}
  {#if dados.length}<div class="acoes">
      <button class="botao" onclick={copiar}>{lote ? 'Copiar lista' : 'Copiar'}</button>
      <button class="botao botao-claro" onclick={() => salvar('csv')}>CSV</button>
      <button class="botao botao-claro" onclick={() => salvar('json')}>JSON</button>
    </div>{/if}
  <span role="status">{aviso}</span>
  <small>
    A conferência matemática não comprova existência, titularidade, autenticidade ou situação cadastral.
  </small>
</div>
