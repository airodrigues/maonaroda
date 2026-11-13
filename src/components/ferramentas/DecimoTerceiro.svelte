<script lang="ts">
  import { onMount } from 'svelte';
  import type { TabelaLegal } from '../../data/legal/tipos';
  import { calcularDecimoTerceiro, validarDecimo, type EntradaDecimo } from '../../lib/calc/decimo-terceiro';
  import { formatarMoeda, formatarPercentual, type Centavos } from '../../lib/calc/dinheiro';
  import { MAX_DEPENDENTES } from '../../lib/calc/validacao';
  import { lerEstado, montarBusca, type Esquema } from '../../lib/estado-url';
  import BotaoCompartilhar from '../ui/BotaoCompartilhar.svelte';
  import BotaoCopiar from '../ui/BotaoCopiar.svelte';
  import CampoMoeda from '../ui/CampoMoeda.svelte';
  import CampoNumero from '../ui/CampoNumero.svelte';
  import CartaoResultado from '../ui/CartaoResultado.svelte';
  import LinhaDetalhe from '../ui/LinhaDetalhe.svelte';
  import { detalheIrrf, faixaInss, textoReducao } from './textos';

  interface Props {
    tabela: TabelaLegal;
  }

  let { tabela }: Props = $props();

  // Prazos da Lei 4.749/1965 (arts. 1º e 2º) — ver docs/regras-legais-2026.md.
  const PRAZO_PRIMEIRA = '30 de novembro';
  const PRAZO_SEGUNDA = '20 de dezembro';

  const ESQUEMA = {
    salario: { tipo: 'moeda' },
    meses: { tipo: 'inteiro', min: 1, max: 12 },
    dependentes: { tipo: 'inteiro', min: 0, max: MAX_DEPENDENTES },
    adicionais: { tipo: 'moeda' },
  } as const satisfies Esquema;

  let salario = $state<Centavos | null>(null);
  let meses = $state<number | null>(12);
  let dependentes = $state<number | null>(0);
  let adicionais = $state<Centavos | null>(null);
  let montado = $state(false);
  let endereco = $state('');

  const entrada = $derived<EntradaDecimo>({
    salario: salario ?? 0,
    meses: meses ?? 0,
    dependentes: dependentes ?? 0,
    mediaAdicionais: adicionais ?? 0,
  });
  // Meses vazio não é erro: só não há o que mostrar ainda.
  const erros = $derived(meses === null ? [] : validarDecimo(entrada));
  const erroDe = (campo: string) => erros.find((e) => e.campo === campo)?.mensagem;
  const resultado = $derived(
    entrada.salario > 0 && meses !== null && erros.length === 0 ? calcularDecimoTerceiro(entrada, tabela) : null,
  );

  onMount(() => {
    const daUrl = lerEstado(location.search, ESQUEMA);
    if (typeof daUrl['salario'] === 'number') salario = daUrl['salario'];
    if (typeof daUrl['meses'] === 'number') meses = daUrl['meses'];
    if (typeof daUrl['dependentes'] === 'number') dependentes = daUrl['dependentes'];
    if (typeof daUrl['adicionais'] === 'number') adicionais = daUrl['adicionais'];
    montado = true;
  });

  $effect(() => {
    if (!montado) return;
    const busca = montarBusca(
      { salario, meses: meses === 12 ? null : meses, dependentes: dependentes || null, adicionais },
      ESQUEMA,
    );
    history.replaceState(history.state, '', `${location.pathname}${busca}${location.hash}`);
    endereco = location.href;
  });

  const textoCopiar = $derived(
    resultado
      ? [
          `13º bruto: ${formatarMoeda(resultado.bruto)}`,
          `1ª parcela (até ${PRAZO_PRIMEIRA}): ${formatarMoeda(resultado.primeiraParcela)}`,
          `INSS: ${formatarMoeda(resultado.inss.total)}`,
          `Imposto de Renda: ${formatarMoeda(resultado.irrf.total)}`,
          `2ª parcela (até ${PRAZO_SEGUNDA}): ${formatarMoeda(resultado.segundaParcela)}`,
          `Total líquido: ${formatarMoeda(resultado.liquidoTotal)}`,
          `Calculado em ${endereco}`,
        ].join('\n')
      : '',
  );
</script>

<div class="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-8">
  <form class="cartao grid gap-5 p-4 sm:p-5" onsubmit={(e) => e.preventDefault()} novalidate>
    <h2 class="sr-only">Seus dados</h2>
    <CampoMoeda id="salario" rotulo="Salário bruto" ajuda="O salário de dezembro, antes dos descontos." bind:valor={salario} />
    <CampoNumero
      id="meses"
      rotulo="Meses trabalhados no ano"
      min={1}
      max={12}
      erro={erroDe('meses')}
      ajuda="Conte o mês em que você trabalhou 15 dias ou mais."
      bind:valor={meses}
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
      ajuda="Se você recebe horas extras, comissões ou adicionais, a média deles no ano entra no 13º."
      bind:valor={adicionais}
    />
  </form>

  {#if resultado}
    {@const r = resultado}
    <section aria-label="Resultado" class="grid gap-4 lg:sticky lg:top-4">
      <CartaoResultado rotulo="Total líquido do 13º" valor={r.liquidoTotal}>
        <LinhaDetalhe
          rotulo="13º bruto"
          valor={r.bruto}
          detalhe="{formatarMoeda(entrada.salario + entrada.mediaAdicionais)} × {entrada.meses}/12"
        />

        <LinhaDetalhe
          rotulo="1ª parcela"
          valor={r.primeiraParcela}
          detalhe="Metade do 13º, sem descontos. Paga até {PRAZO_PRIMEIRA}."
        />
        <LinhaDetalhe
          rotulo="INSS"
          valor={r.inss.total}
          negativo
          detalhe="Sobre o 13º inteiro. Alíquota efetiva de {formatarPercentual(r.inss.aliquotaEfetiva)}"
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
          detalhe={detalheIrrf(r.irrf, 'INSS do 13º e dependentes')}
        />
        {#if r.irrf.reducao > 0}
          <LinhaDetalhe
            rotulo="Redução de {tabela.ano} no imposto"
            valor={r.irrf.reducao}
            detalhe="Já abatida do imposto acima, que pela tabela seria {formatarMoeda(r.irrf.impostoSemReducao)}. {textoReducao(tabela)}"
          />
        {/if}
        <LinhaDetalhe
          rotulo="2ª parcela"
          valor={r.segundaParcela}
          detalhe="A outra metade, menos INSS e Imposto de Renda. Paga até {PRAZO_SEGUNDA}."
        />

        <div class="mt-3 border-t-2 border-contorno pt-1">
          <LinhaDetalhe rotulo="Total líquido" valor={r.liquidoTotal} detalhe="1ª parcela + 2ª parcela" />
        </div>

        <div class="mt-4 flex flex-wrap gap-3">
          <BotaoCopiar texto={textoCopiar} />
          <BotaoCompartilhar url={endereco} titulo="Meu 13º salário" />
        </div>
      </CartaoResultado>
    </section>
  {:else}
    <div class="hidden rounded-cartao border-2 border-dashed border-contorno p-6 text-suave lg:block">
      Preencha o salário bruto para ver as duas parcelas do 13º, os descontos e as datas de pagamento.
    </div>
  {/if}
</div>
