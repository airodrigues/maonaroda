<script lang="ts">
  import { onMount } from 'svelte';
  import type { TabelaLegal } from '../../data/legal/tipos';
  import { formatarData } from '../../lib/calc/datas';
  import { formatarMoeda, formatarPercentual, type Centavos } from '../../lib/calc/dinheiro';
  import { calcularFerias, validarFerias, type EntradaFerias } from '../../lib/calc/ferias';
  import { MAX_DEPENDENTES } from '../../lib/calc/validacao';
  import { lerEstado, montarBusca, type Esquema } from '../../lib/estado-url';
  import BotaoCompartilhar from '../ui/BotaoCompartilhar.svelte';
  import BotaoCopiar from '../ui/BotaoCopiar.svelte';
  import CaixaMarcar from '../ui/CaixaMarcar.svelte';
  import CampoData from '../ui/CampoData.svelte';
  import CampoMoeda from '../ui/CampoMoeda.svelte';
  import CampoNumero from '../ui/CampoNumero.svelte';
  import CartaoResultado from '../ui/CartaoResultado.svelte';
  import LinhaDetalhe from '../ui/LinhaDetalhe.svelte';
  import { detalheIrrf, faixaInss, textoReducao } from './textos';

  interface Props {
    tabela: TabelaLegal;
  }

  let { tabela }: Props = $props();

  const ESQUEMA = {
    salario: { tipo: 'moeda' },
    dias: { tipo: 'inteiro', min: 5, max: 30 },
    vender: { tipo: 'inteiro', min: 0, max: 10 },
    adiantar13: { tipo: 'booleano' },
    dependentes: { tipo: 'inteiro', min: 0, max: MAX_DEPENDENTES },
    adicionais: { tipo: 'moeda' },
    inicio: { tipo: 'data' },
  } as const satisfies Esquema;

  let salario = $state<Centavos | null>(null);
  let dias = $state<number | null>(30);
  let vender = $state<number | null>(0);
  let adiantar13 = $state(false);
  let dependentes = $state<number | null>(0);
  let adicionais = $state<Centavos | null>(null);
  let inicio = $state<string | null>(null);
  let montado = $state(false);
  let endereco = $state('');

  const entrada = $derived<EntradaFerias>({
    salario: salario ?? 0,
    dias: dias ?? 0,
    diasVendidos: vender ?? 0,
    adiantar13,
    dependentes: dependentes ?? 0,
    mediaAdicionais: adicionais ?? 0,
    inicio,
  });
  // Dias vazio não é erro: só não há o que mostrar ainda.
  const erros = $derived(dias === null ? [] : validarFerias(entrada));
  const erroDe = (campo: string) => erros.find((e) => e.campo === campo)?.mensagem;
  const resultado = $derived(
    entrada.salario > 0 && dias !== null && erros.length === 0 ? calcularFerias(entrada, tabela) : null,
  );

  onMount(() => {
    const daUrl = lerEstado(location.search, ESQUEMA);
    if (typeof daUrl['salario'] === 'number') salario = daUrl['salario'];
    if (typeof daUrl['dias'] === 'number') dias = daUrl['dias'];
    if (typeof daUrl['vender'] === 'number') vender = daUrl['vender'];
    if (daUrl['adiantar13'] === true) adiantar13 = true;
    if (typeof daUrl['dependentes'] === 'number') dependentes = daUrl['dependentes'];
    if (typeof daUrl['adicionais'] === 'number') adicionais = daUrl['adicionais'];
    if (typeof daUrl['inicio'] === 'string') inicio = daUrl['inicio'];
    montado = true;
  });

  $effect(() => {
    if (!montado) return;
    const busca = montarBusca(
      {
        salario,
        dias: dias === 30 ? null : dias,
        vender: vender || null,
        adiantar13,
        dependentes: dependentes || null,
        adicionais,
        inicio,
      },
      ESQUEMA,
    );
    history.replaceState(history.state, '', `${location.pathname}${busca}${location.hash}`);
    endereco = location.href;
  });

  const textoCopiar = $derived(
    resultado
      ? [
          `Férias (${entrada.dias} dias): ${formatarMoeda(resultado.ferias)}`,
          `1/3 constitucional: ${formatarMoeda(resultado.terco)}`,
          ...(resultado.abono
            ? [
                `Abono pecuniário (${entrada.diasVendidos} dias): ${formatarMoeda(resultado.abono)}`,
                `1/3 sobre o abono: ${formatarMoeda(resultado.tercoAbono)}`,
              ]
            : []),
          ...(resultado.adiantamento13 ? [`Adiantamento do 13º: ${formatarMoeda(resultado.adiantamento13)}`] : []),
          `INSS: ${formatarMoeda(resultado.inss.total)}`,
          `Imposto de Renda: ${formatarMoeda(resultado.irrf.total)}`,
          `Total líquido: ${formatarMoeda(resultado.liquido)}`,
          ...(resultado.pagarAte ? [`Pagamento até ${formatarData(resultado.pagarAte)}`] : []),
          `Calculado em ${endereco}`,
        ].join('\n')
      : '',
  );
</script>

<div class="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-8">
  <form class="cartao grid gap-5 p-4 sm:p-5" onsubmit={(e) => e.preventDefault()} novalidate>
    <h2 class="sr-only">Seus dados</h2>
    <CampoMoeda id="salario" rotulo="Salário bruto" ajuda="O valor da carteira, antes dos descontos." bind:valor={salario} />
    <CampoNumero
      id="dias"
      rotulo="Dias de férias"
      min={5}
      max={30}
      erro={erroDe('dias')}
      ajuda="Dias de descanso. Dá para dividir as férias em até três partes."
      bind:valor={dias}
    />
    <CampoNumero
      id="vender"
      rotulo="Dias para vender"
      min={0}
      max={10}
      erro={erroDe('diasVendidos')}
      ajuda="O abono pecuniário: até 1/3 das férias vira dinheiro em vez de descanso."
      bind:valor={vender}
    />
    <CaixaMarcar
      id="adiantar13"
      rotulo="Adiantar a 1ª parcela do 13º"
      ajuda="Só se você pediu em janeiro para receber a 1ª parcela junto com as férias."
      bind:valor={adiantar13}
    />
    <CampoNumero
      id="dependentes"
      rotulo="Dependentes"
      min={0}
      max={MAX_DEPENDENTES}
      erro={erroDe('dependentes')}
      ajuda="Filhos e outras pessoas que você declara no Imposto de Renda."
      bind:valor={dependentes}
    />
    <CampoMoeda
      id="adicionais"
      rotulo="Média mensal de horas extras e comissões"
      opcional
      ajuda="Se você recebe horas extras, comissões ou adicionais com frequência, a média deles entra nas férias."
      bind:valor={adicionais}
    />
    <CampoData
      id="inicio"
      rotulo="Início das férias"
      opcional
      erro={erroDe('inicio')}
      ajuda="Para saber até quando a empresa tem que pagar."
      bind:valor={inicio}
    />
  </form>

  {#if resultado}
    {@const r = resultado}
    <section aria-label="Resultado" class="grid gap-4 lg:sticky lg:top-4">
      <CartaoResultado rotulo="Total líquido das férias" valor={r.liquido}>
        {#if r.pagarAte}
          <p class="mb-2 rounded-campo border-2 border-contorno bg-realce p-3 font-semibold">
            Pagamento até {formatarData(r.pagarAte)}, 2 dias antes do início das férias.
          </p>
        {/if}

        <LinhaDetalhe
          rotulo="Férias"
          valor={r.ferias}
          detalhe="{entrada.dias} dias de {formatarMoeda(entrada.salario + entrada.mediaAdicionais)} por mês"
        />
        <LinhaDetalhe rotulo="1/3 constitucional" valor={r.terco} detalhe="Um terço a mais sobre as férias" />
        {#if r.abono > 0}
          <LinhaDetalhe
            rotulo="Abono pecuniário"
            valor={r.abono}
            detalhe="{entrada.diasVendidos} dias vendidos. Sem INSS e sem Imposto de Renda."
          />
          <LinhaDetalhe
            rotulo="1/3 sobre o abono"
            valor={r.tercoAbono}
            detalhe="Este terço tem INSS e Imposto de Renda, segundo a Receita Federal."
          />
        {/if}
        {#if r.adiantamento13 > 0}
          <LinhaDetalhe
            rotulo="Adiantamento do 13º"
            valor={r.adiantamento13}
            detalhe="1ª parcela, metade do salário, sem descontos."
          />
        {/if}

        <LinhaDetalhe
          rotulo="INSS"
          valor={r.inss.total}
          negativo
          detalhe="Sobre as férias e os terços. Alíquota efetiva de {formatarPercentual(r.inss.aliquotaEfetiva)}"
        />
        <details class="-mt-1 mb-1 text-sm">
          <summary class="flex min-h-11 cursor-pointer items-center font-semibold underline decoration-2 underline-offset-3">
            Ver o INSS faixa por faixa
          </summary>
          <ul class="grid gap-1 pb-2 pl-3">
            {#each r.inss.faixas as faixa, i (i)}
              <li class="flex justify-between gap-3">
                <span>{faixaInss(faixa.aliquota, faixa.base)}</span>
                <span class="valor font-semibold">{formatarMoeda(faixa.valor)}</span>
              </li>
            {/each}
          </ul>
        </details>
        <LinhaDetalhe
          rotulo="Imposto de Renda"
          valor={r.irrf.impostoSemReducao === 0 ? 'isento' : r.irrf.total}
          negativo
          inativa={r.irrf.impostoSemReducao === 0}
          detalhe={detalheIrrf(r.irrf, 'INSS das férias e dependentes')}
        />
        {#if r.irrf.reducao > 0}
          <LinhaDetalhe
            rotulo="Redução de {tabela.ano} no imposto"
            valor={r.irrf.reducao}
            detalhe="Já abatida do imposto acima, que pela tabela seria {formatarMoeda(r.irrf.impostoSemReducao)}. {textoReducao(tabela)}"
          />
        {/if}

        <div class="mt-3 border-t-2 border-contorno pt-1">
          <LinhaDetalhe rotulo="Total líquido" valor={r.liquido} />
        </div>

        <div class="mt-4 flex flex-wrap gap-3">
          <BotaoCopiar texto={textoCopiar} />
          <BotaoCompartilhar url={endereco} titulo="Minhas férias" />
        </div>
      </CartaoResultado>
    </section>
  {:else}
    <div class="hidden rounded-cartao border-2 border-dashed border-contorno p-6 text-suave lg:block">
      {#if erros.length > 0}
        Corrija o campo marcado no formulário para ver o resultado.
      {:else}
        Preencha o salário bruto para ver o valor das férias, com o terço, a venda de dias e os descontos.
      {/if}
    </div>
  {/if}
</div>
