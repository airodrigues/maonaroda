<script lang="ts">
  import { onMount } from 'svelte';
  import type { Centavos } from '../../lib/calc/dinheiro';
  import BotaoCompartilhar from '../ui/BotaoCompartilhar.svelte';
  import BotaoCopiar from '../ui/BotaoCopiar.svelte';
  import CampoData from '../ui/CampoData.svelte';
  import CampoMoeda from '../ui/CampoMoeda.svelte';
  import CampoNumero from '../ui/CampoNumero.svelte';
  import CartaoResultado from '../ui/CartaoResultado.svelte';
  import LinhaDetalhe from '../ui/LinhaDetalhe.svelte';
  import Seletor from '../ui/Seletor.svelte';

  interface Props {
    /** A vitrine aparece duas vezes na página (tema claro e escuro): o prefixo deixa os ids únicos. */
    prefixo: string;
  }

  let { prefixo }: Props = $props();

  let bruto = $state<Centavos | null>(null);
  let pensao = $state<Centavos | null>(null);
  let dependentes = $state<number | null>(0);
  let admissao = $state<string | null>(null);
  let motivo = $state('sem-justa-causa');
  let pronto = $state(false);

  const desconto = $derived(Math.round((bruto ?? 0) * 0.1));
  const liquido = $derived(Math.max(0, (bruto ?? 0) - desconto - (pensao ?? 0)));

  onMount(() => (pronto = true));
</script>

<div class="grid gap-6" data-pronto={pronto ? '' : undefined}>
  <div class="cartao grid gap-5 p-4 sm:p-5">
    <CampoMoeda id="{prefixo}-bruto" rotulo="Salário bruto" bind:valor={bruto} />
    <CampoMoeda
      id="{prefixo}-pensao"
      rotulo="Pensão alimentícia"
      opcional
      ajuda="Só se for descontada direto do salário."
      bind:valor={pensao}
    />
    <CampoMoeda id="{prefixo}-erro" rotulo="Outros descontos" valor={null} erro="Exemplo de mensagem de erro." />
    <CampoNumero id="{prefixo}-dependentes" rotulo="Dependentes" min={0} max={3} bind:valor={dependentes} />
    <CampoData id="{prefixo}-admissao" rotulo="Data de admissão" bind:valor={admissao} />
    <Seletor
      id="{prefixo}-motivo"
      rotulo="Motivo da saída"
      bind:valor={motivo}
      opcoes={[
        { valor: 'sem-justa-causa', rotulo: 'Demissão sem justa causa' },
        { valor: 'pedido', rotulo: 'Pedido de demissão' },
        { valor: 'acordo', rotulo: 'Acordo' },
      ]}
    />
    <dl class="grid grid-cols-[auto_1fr] gap-x-3 text-sm text-suave">
      <dt>bruto</dt><dd data-testid="eco-moeda">{bruto ?? 'vazio'}</dd>
      <dt>dependentes</dt><dd>{dependentes ?? 'vazio'}</dd>
      <dt>admissão</dt><dd>{admissao ?? 'vazio'}</dd>
      <dt>motivo</dt><dd data-testid="eco-opcao">{motivo}</dd>
    </dl>
  </div>

  <CartaoResultado rotulo="Salário líquido" valor={liquido}>
    <LinhaDetalhe rotulo="Salário bruto" valor={bruto ?? 0} />
    <LinhaDetalhe rotulo="Desconto de exemplo" valor={desconto} negativo detalhe="10% do bruto" />
    <LinhaDetalhe rotulo="Pensão alimentícia" valor={pensao ?? 0} negativo inativa={!pensao} />
    <LinhaDetalhe rotulo="Imposto de Renda" valor="isento" inativa />
    <div class="mt-3 flex flex-wrap gap-3">
      <BotaoCopiar texto="Salário líquido: {liquido}" />
      <BotaoCompartilhar url="https://maonarodaweb.com.br/dev/componentes/" titulo="Vitrine de componentes" />
    </div>
  </CartaoResultado>
</div>
