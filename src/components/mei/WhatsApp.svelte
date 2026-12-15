<script lang="ts">
  import Campo from './Campo.svelte';
  import BotaoCopiar from '../ui/BotaoCopiar.svelte';
  import { link } from '../../lib/calc/mei';
  let ddi = $state('55'),
    telefone = $state(''),
    mensagem = $state('');
  const endereco = $derived(link(ddi, telefone, mensagem));
</script>

<div class="campos-mei">
  <Campo rotulo="Código do país (DDI)" tipo="telefone" bind:valor={ddi} maximo={4} />
  <Campo rotulo="Telefone com DDD" tipo="telefone" bind:valor={telefone} dica="(11) 91234-5678" maximo={25} />
  <label>
    Mensagem inicial (opcional)<textarea
      rows="5"
      maxlength="500"
      bind:value={mensagem}
      placeholder="Olá! Gostaria de um orçamento."></textarea>
  </label>
</div>
<div class="resumo-mei">
  <h2>Link da conversa</h2>
  {#if endereco}
    <textarea aria-label="Link gerado" rows="4" readonly value={endereco}></textarea>
    <BotaoCopiar texto={endereco} rotulo="Copiar link" />
    <a href={endereco} target="_blank" rel="noopener noreferrer" class="botao botao-claro">
      Abrir no WhatsApp
    </a>
    <small>
      Quem receber o link verá o número e a mensagem. Ao abrir, esses dados são enviados ao WhatsApp.
    </small>
  {:else}<span aria-live="polite">
      {telefone ? 'Confira o DDI, o DDD e o número.' : 'Digite seu telefone com DDD.'}
    </span>{/if}
</div>
