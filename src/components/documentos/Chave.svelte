<script lang="ts">
  import { lerChave } from '../../lib/documentos/documentos';
  let entrada = $state(''),
    erro = $state('');
  let resultado = $state<ReturnType<typeof lerChave>>();
  function limpar() {
    erro = '';
    resultado = undefined;
  }
  function ler() {
    limpar();
    try {
      resultado = lerChave(entrada);
    } catch (e) {
      erro = (e as Error).message;
    }
  }
</script>

<div class="campos-mei">
  <label>
    Chave de acesso<textarea
      rows="3"
      maxlength="120"
      autocomplete="off"
      spellcheck="false"
      placeholder="Cole os 44 caracteres"
      bind:value={entrada}
      oninput={limpar}></textarea>
  </label>
  <small>Aceita espaços entre grupos e letras no CNPJ do emitente.</small>
  <button class="botao pressionavel" onclick={ler}>Ler chave</button>
  <button
    class="botao botao-claro"
    onclick={() => {
      entrada = '';
      limpar();
    }}
  >
    Limpar dados
  </button>
  {#if erro}<p role="alert">{erro}</p>{/if}
  <small>
    A leitura acontece no navegador. Para consultar a autorização, abra o portal e cole a chave lá.
  </small>
  <div class="acoes">
    <a
      class="botao botao-claro"
      target="_blank"
      rel="noreferrer"
      href="https://www.nfe.fazenda.gov.br/portal/"
    >
      Portal da NF-e
    </a>
    <a
      class="botao botao-claro"
      target="_blank"
      rel="noreferrer"
      href="https://www.cte.fazenda.gov.br/portal/"
    >
      Portal do CT-e
    </a>
  </div>
</div>
<div class="resumo-mei" aria-live="polite">
  <h2>{resultado?.modelo ?? 'Dados da chave'}</h2>
  {#if resultado}
    <div class="segmentos sobre-cor">
      {#each resultado.campos as [nome, trecho]}<span title={nome}>{trecho}</span>{/each}
    </div>
    {#each resultado.campos as [nome, trecho, valor]}<p>{nome}<b>{valor ?? trecho}</b></p>{/each}
  {:else}Confira o estado, o período de emissão, o emitente e os demais campos da nota ou do conhecimento de
    transporte.{/if}
  <small>O dígito confere a estrutura da chave. Só o portal oficial confirma a autorização.</small>
</div>
