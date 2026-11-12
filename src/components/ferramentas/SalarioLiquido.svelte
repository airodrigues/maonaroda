<script lang="ts">
  import { onMount } from 'svelte';
  import type { TabelaLegal } from '../../data/legal/tipos';
  import { formatarMoeda, formatarPercentual, type Centavos } from '../../lib/calc/dinheiro';
  import { calcularSalarioLiquido, validarSalario, type EntradaSalario } from '../../lib/calc/salario-liquido';
  import { MAX_DEPENDENTES } from '../../lib/calc/validacao';
  import { lerEstado, montarBusca, type Esquema } from '../../lib/estado-url';
  import BotaoCompartilhar from '../ui/BotaoCompartilhar.svelte';
  import BotaoCopiar from '../ui/BotaoCopiar.svelte';
  import CampoMoeda from '../ui/CampoMoeda.svelte';
  import CampoNumero from '../ui/CampoNumero.svelte';
  import CartaoResultado from '../ui/CartaoResultado.svelte';
  import LinhaDetalhe from '../ui/LinhaDetalhe.svelte';

  interface Props {
    tabela: TabelaLegal;
    inicial?: Partial<EntradaSalario>;
  }

  let { tabela, inicial = {} }: Props = $props();

  const ESQUEMA = {
    bruto: { tipo: 'moeda' },
    dependentes: { tipo: 'inteiro', min: 0, max: MAX_DEPENDENTES },
    pensao: { tipo: 'moeda' },
    outros: { tipo: 'moeda' },
  } as const satisfies Esquema;

  let bruto = $state<Centavos | null>(inicial.bruto ?? null);
  let dependentes = $state<number | null>(inicial.dependentes ?? 0);
  let pensao = $state<Centavos | null>(inicial.pensao ?? null);
  let outros = $state<Centavos | null>(inicial.outrosDescontos ?? null);
  let montado = $state(false);
  let endereco = $state('');

  const entrada = $derived<EntradaSalario>({
    bruto: bruto ?? 0,
    dependentes: dependentes ?? 0,
    pensao: pensao ?? 0,
    outrosDescontos: outros ?? 0,
  });
  const erros = $derived(validarSalario(entrada));
  const erroDependentes = $derived(erros.find((e) => e.campo === 'dependentes')?.mensagem);
  // Vazio ou zero: nada a mostrar ainda (sem erro).
  const resultado = $derived(entrada.bruto > 0 && erros.length === 0 ? calcularSalarioLiquido(entrada, tabela) : null);

  // A URL tem precedência sobre os valores iniciais da página.
  onMount(() => {
    const daUrl = lerEstado(location.search, ESQUEMA);
    if (typeof daUrl['bruto'] === 'number') bruto = daUrl['bruto'];
    if (typeof daUrl['dependentes'] === 'number') dependentes = daUrl['dependentes'];
    if (typeof daUrl['pensao'] === 'number') pensao = daUrl['pensao'];
    if (typeof daUrl['outros'] === 'number') outros = daUrl['outros'];
    montado = true;
  });

  // Mantém a URL em dia para o link compartilhado abrir preenchido.
  $effect(() => {
    if (!montado) return;
    const busca = montarBusca({ bruto, dependentes: dependentes || null, pensao, outros }, ESQUEMA);
    history.replaceState(history.state, '', `${location.pathname}${busca}${location.hash}`);
    endereco = location.href;
  });

  const regraReducao = tabela.irrf.reducao;
  const textoReducao = regraReducao
    ? `A lei abate até ${formatarMoeda(regraReducao.reducaoMaxima)} do imposto de quem ganha menos de ${formatarMoeda(regraReducao.limiteReducao)}.`
    : '';

  const pct = (fracao: number, casas = 1) => formatarPercentual(fracao, casas);
  // "9%", não "9,0%"; "7,5%" mantém a casa.
  const faixaTexto = (aliquota: number, base: Centavos) =>
    `${pct(aliquota, Math.round(aliquota * 1000) % 10 === 0 ? 0 : 1)} sobre ${formatarMoeda(base)}`;

  const textoCopiar = $derived(
    resultado
      ? [
          `Salário bruto: ${formatarMoeda(resultado.bruto)}`,
          `INSS: ${formatarMoeda(resultado.inss.total)}`,
          `Imposto de Renda: ${formatarMoeda(resultado.irrf.total)}`,
          ...(resultado.pensao ? [`Pensão alimentícia: ${formatarMoeda(resultado.pensao)}`] : []),
          ...(resultado.outrosDescontos ? [`Outros descontos: ${formatarMoeda(resultado.outrosDescontos)}`] : []),
          `Salário líquido: ${formatarMoeda(resultado.liquido)}`,
          `Calculado em ${endereco}`,
        ].join('\n')
      : '',
  );
</script>

<div class="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-8">
  <form class="cartao grid gap-5 p-4 sm:p-5" onsubmit={(e) => e.preventDefault()} novalidate>
    <h2 class="sr-only">Seus dados</h2>
    <CampoMoeda id="bruto" rotulo="Salário bruto" ajuda="O valor da carteira, antes dos descontos." bind:valor={bruto} />
    <CampoNumero
      id="dependentes"
      rotulo="Dependentes"
      min={0}
      max={MAX_DEPENDENTES}
      erro={erroDependentes}
      ajuda="Filhos e outras pessoas que você declara no Imposto de Renda."
      bind:valor={dependentes}
    />
    <CampoMoeda
      id="pensao"
      rotulo="Pensão alimentícia"
      opcional
      ajuda="Só a pensão descontada direto do salário, por decisão judicial ou acordo homologado."
      bind:valor={pensao}
    />
    <CampoMoeda
      id="outros"
      rotulo="Outros descontos"
      opcional
      ajuda="Vale-transporte, plano de saúde, empréstimo consignado e afins."
      bind:valor={outros}
    />
  </form>

  {#if resultado}
    {@const r = resultado}
    {@const parteLiquido = r.bruto > 0 ? r.liquido / r.bruto : 0}
    <section aria-label="Resultado" class="grid gap-4 lg:sticky lg:top-4">
      <CartaoResultado rotulo="Salário líquido" valor={r.liquido}>
        {#if r.descontosExcedemBruto}
          <p class="mb-2 rounded-campo border-2 border-contorno bg-realce p-3 font-semibold">
            Os descontos informados são maiores que o salário bruto, então o líquido fica em R$ 0,00. Confira os
            valores de pensão e de outros descontos.
          </p>
        {/if}

        <LinhaDetalhe rotulo="Salário bruto" valor={r.bruto} />
        <LinhaDetalhe
          rotulo="INSS"
          valor={r.inss.total}
          negativo
          detalhe="Alíquota efetiva de {pct(r.inss.aliquotaEfetiva)}{r.bruto >= tabela.inss.faixas.at(-1)!.ate ? ' (no teto)' : ''}"
        />
        <details class="group -mt-1 mb-1 text-sm">
          <summary class="flex min-h-11 cursor-pointer items-center font-semibold underline decoration-2 underline-offset-3">
            Ver o INSS faixa por faixa
          </summary>
          <ul class="grid gap-1 pb-2 pl-3">
            {#each r.inss.faixas as faixa, i (i)}
              <li class="flex justify-between gap-3">
                <span>{faixaTexto(faixa.aliquota, faixa.base)}</span>
                <span class="valor font-semibold">{formatarMoeda(faixa.valor)}</span>
              </li>
            {/each}
          </ul>
        </details>

        <LinhaDetalhe
          rotulo="Imposto de Renda"
          valor={r.irrf.total > 0 ? r.irrf.total : 'isento'}
          negativo
          inativa={r.irrf.total === 0}
          detalhe="Alíquota efetiva de {pct(r.irrf.aliquotaEfetiva)}. Base de {formatarMoeda(r.irrf.base)}, com {r.irrf.metodo === 'simplificado'
            ? `desconto simplificado de ${formatarMoeda(r.irrf.deducoes)}`
            : `deduções legais de ${formatarMoeda(r.irrf.deducoes)} (INSS, dependentes e pensão)`}"
        />
        {#if r.irrf.reducao > 0}
          <LinhaDetalhe
            rotulo="Redução de {tabela.ano} no imposto"
            valor={r.irrf.reducao}
            detalhe="Já abatida do imposto acima, que pela tabela seria {formatarMoeda(r.irrf.impostoSemReducao)}. {textoReducao}"
          />
        {/if}
        {#if r.pensao > 0}
          <LinhaDetalhe rotulo="Pensão alimentícia" valor={r.pensao} negativo />
        {/if}
        {#if r.outrosDescontos > 0}
          <LinhaDetalhe rotulo="Outros descontos" valor={r.outrosDescontos} negativo />
        {/if}
        <LinhaDetalhe
          rotulo="Total de descontos"
          valor={r.totalDescontos}
          negativo
          detalhe="{pct(r.totalDescontos / r.bruto)} do salário bruto"
        />

        <div class="mt-3">
          <div
            class="flex h-5 overflow-hidden rounded-full border-2 border-contorno"
            role="img"
            aria-label="Proporção: {pct(parteLiquido, 0)} fica com você e {pct(1 - parteLiquido, 0)} vai para descontos"
          >
            <div class="bg-marca" style="width: {parteLiquido * 100}%"></div>
            <div class="flex-1 bg-[repeating-linear-gradient(135deg,var(--contorno)_0_2px,transparent_2px_7px)]"></div>
          </div>
          <p class="mt-1.5 flex justify-between gap-3 text-sm" aria-hidden="true">
            <span><span class="font-semibold">Fica com você:</span> {pct(parteLiquido, 0)}</span>
            <span><span class="font-semibold">Descontos:</span> {pct(1 - parteLiquido, 0)}</span>
          </p>
        </div>

        <div class="mt-4 flex flex-wrap gap-3">
          <BotaoCopiar texto={textoCopiar} />
          <BotaoCompartilhar url={endereco} titulo="Meu salário líquido" />
        </div>
      </CartaoResultado>
    </section>
  {:else}
    <div class="hidden rounded-cartao border-2 border-dashed border-contorno p-6 text-suave lg:block">
      Preencha o salário bruto para ver quanto cai na conta, com cada desconto explicado.
    </div>
  {/if}
</div>
