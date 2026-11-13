<script lang="ts">
  import { onMount } from 'svelte';
  import type { TabelaLegal } from '../../data/legal/tipos';
  import { formatarMoeda, formatarPercentual, type Centavos } from '../../lib/calc/dinheiro';
  import {
    AVISOS_POR_MOTIVO,
    calcularRescisao,
    validarRescisao,
    type Aviso,
    type EntradaRescisao,
    type Motivo,
  } from '../../lib/calc/rescisao';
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
  import Seletor from '../ui/Seletor.svelte';

  interface Props {
    tabela: TabelaLegal;
  }

  let { tabela }: Props = $props();

  // Na URL, motivos e avisos vão com nomes legíveis.
  const MOTIVOS: { valor: Motivo; url: string; rotulo: string; nome: string }[] = [
    { valor: 'semJustaCausa', url: 'sem-justa-causa', rotulo: 'Demissão sem justa causa', nome: 'na demissão sem justa causa' },
    { valor: 'pedidoDemissao', url: 'pedido', rotulo: 'Pedido de demissão', nome: 'no pedido de demissão' },
    { valor: 'acordo', url: 'acordo', rotulo: 'Acordo entre as partes', nome: 'na demissão por acordo' },
    { valor: 'justaCausa', url: 'justa-causa', rotulo: 'Demissão por justa causa', nome: 'na demissão por justa causa' },
    { valor: 'fimExperiencia', url: 'experiencia', rotulo: 'Fim do contrato de experiência', nome: 'no fim do contrato de experiência' },
  ];
  const AVISOS: { valor: Aviso; url: string; rotulo: string }[] = [
    { valor: 'trabalhado', url: 'trabalhado', rotulo: 'Trabalhado' },
    { valor: 'indenizado', url: 'indenizado', rotulo: 'Indenizado' },
    { valor: 'naoCumprido', url: 'nao-cumprido', rotulo: 'Não cumprido' },
  ];

  const ESQUEMA = {
    salario: { tipo: 'moeda' },
    admissao: { tipo: 'data' },
    desligamento: { tipo: 'data' },
    motivo: { tipo: 'opcao', opcoes: MOTIVOS.map((m) => m.url) },
    aviso: { tipo: 'opcao', opcoes: AVISOS.map((a) => a.url) },
    vencidas: { tipo: 'booleano' },
    fgts: { tipo: 'moeda' },
    dependentes: { tipo: 'inteiro', min: 0, max: MAX_DEPENDENTES },
  } as const satisfies Esquema;

  let salario = $state<Centavos | null>(null);
  let admissao = $state<string | null>(null);
  let desligamento = $state<string | null>(null);
  let motivoUrl = $state('sem-justa-causa');
  let avisoUrl = $state('trabalhado');
  let vencidas = $state(false);
  let saldoFgts = $state<Centavos | null>(null);
  let dependentes = $state<number | null>(0);
  let montado = $state(false);
  let endereco = $state('');

  const motivo = $derived(MOTIVOS.find((m) => m.url === motivoUrl) ?? MOTIVOS[0]!);
  const avisosDoMotivo = $derived(AVISOS.filter((a) => AVISOS_POR_MOTIVO[motivo.valor].includes(a.valor)));
  const aviso = $derived(AVISOS.find((a) => a.url === avisoUrl) ?? AVISOS[0]!);

  // Trocar o motivo pode deixar o aviso escolhido sem sentido: volta para "Trabalhado".
  $effect(() => {
    if (!avisosDoMotivo.some((a) => a.url === avisoUrl)) avisoUrl = 'trabalhado';
  });

  const entrada = $derived<EntradaRescisao | null>(
    admissao && desligamento
      ? {
          salario: salario ?? 0,
          admissao,
          desligamento,
          motivo: motivo.valor,
          aviso: aviso.valor,
          feriasVencidas: vencidas,
          saldoFgts,
          dependentes: dependentes ?? 0,
        }
      : null,
  );
  const erros = $derived(entrada ? validarRescisao(entrada) : []);
  const erroDe = (campo: string) => erros.find((e) => e.campo === campo)?.mensagem;
  const resultado = $derived(
    entrada && entrada.salario > 0 && erros.length === 0 ? calcularRescisao(entrada, tabela) : null,
  );

  const fracaoMulta = $derived(
    motivo.valor === 'semJustaCausa'
      ? tabela.fgts.multaSemJustaCausa
      : motivo.valor === 'acordo'
        ? tabela.fgts.multaAcordo
        : 0,
  );

  onMount(() => {
    const daUrl = lerEstado(location.search, ESQUEMA);
    if (typeof daUrl['salario'] === 'number') salario = daUrl['salario'];
    if (typeof daUrl['admissao'] === 'string') admissao = daUrl['admissao'];
    if (typeof daUrl['desligamento'] === 'string') desligamento = daUrl['desligamento'];
    if (typeof daUrl['motivo'] === 'string') motivoUrl = daUrl['motivo'];
    if (typeof daUrl['aviso'] === 'string') avisoUrl = daUrl['aviso'];
    if (daUrl['vencidas'] === true) vencidas = true;
    if (typeof daUrl['fgts'] === 'number') saldoFgts = daUrl['fgts'];
    if (typeof daUrl['dependentes'] === 'number') dependentes = daUrl['dependentes'];
    montado = true;
  });

  $effect(() => {
    if (!montado) return;
    const busca = montarBusca(
      {
        salario,
        admissao,
        desligamento,
        motivo: motivoUrl === 'sem-justa-causa' ? null : motivoUrl,
        aviso: avisoUrl === 'trabalhado' ? null : avisoUrl,
        vencidas,
        fgts: saldoFgts,
        dependentes: dependentes || null,
      },
      ESQUEMA,
    );
    history.replaceState(history.state, '', `${location.pathname}${busca}${location.hash}`);
    endereco = location.href;
  });

  const DETALHES: Record<string, string> = {
    decimoTerceiro: 'Se você já recebeu a 1ª parcela do 13º deste ano, a empresa desconta esse valor.',
    decimoTerceiroSeguinte: 'O aviso indenizado conta como tempo de serviço e entrou no ano seguinte.',
  };

  const rotuloVerba = (chave: string, rotulo: string, dias: number) =>
    chave === 'avisoIndenizado' ? `${rotulo} (${dias} dias)` : rotulo;

  const textoCopiar = $derived(
    resultado
      ? [
          `Rescisão: ${motivo.rotulo}`,
          ...resultado.verbas
            .filter((v) => v.aplicavel && v.valor !== 0)
            .map((v) => `${rotuloVerba(v.chave, v.rotulo, resultado.diasAvisoIndenizado)}: ${v.valor < 0 ? '−' : ''}${formatarMoeda(Math.abs(v.valor))}`),
          `Líquido a receber da empresa: ${formatarMoeda(resultado.liquido)}`,
          `Saldo do FGTS${resultado.fgts.estimado ? ' (estimativa)' : ''}: ${formatarMoeda(resultado.fgts.saldo)}`,
          `Multa do FGTS: ${formatarMoeda(resultado.fgts.multa)}`,
          `Pode sacar do FGTS: ${formatarMoeda(resultado.fgts.saque)}`,
          `Calculado em ${endereco}`,
        ].join('\n')
      : '',
  );
</script>

<div class="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-8">
  <form class="cartao grid gap-5 p-4 sm:p-5" onsubmit={(e) => e.preventDefault()} novalidate>
    <h2 class="sr-only">Seus dados</h2>
    <CampoMoeda id="salario" rotulo="Salário bruto" ajuda="O último salário da carteira, antes dos descontos." bind:valor={salario} />
    <CampoData id="admissao" rotulo="Data de admissão" erro={erroDe('admissao')} bind:valor={admissao} />
    <CampoData
      id="desligamento"
      rotulo="Data de desligamento"
      erro={erroDe('desligamento')}
      ajuda="O último dia de trabalho. Com aviso indenizado, o dia em que você foi avisado."
      bind:valor={desligamento}
    />
    <Seletor
      id="motivo"
      rotulo="Motivo da saída"
      opcoes={MOTIVOS.map((m) => ({ valor: m.url, rotulo: m.rotulo }))}
      bind:valor={motivoUrl}
    />
    <Seletor
      id="aviso"
      rotulo="Aviso prévio"
      opcoes={avisosDoMotivo.map((a) => ({ valor: a.url, rotulo: a.rotulo }))}
      bind:valor={avisoUrl}
    />
    <CaixaMarcar
      id="vencidas"
      rotulo="Tenho férias vencidas"
      ajuda="Marque se você já completou um ano de trabalho e ainda não tirou as férias desse ano."
      bind:valor={vencidas}
    />
    <CampoMoeda
      id="fgts"
      rotulo="Saldo do FGTS"
      opcional
      ajuda="Está no app FGTS. Sem ele, estimamos o saldo pelos meses trabalhados."
      bind:valor={saldoFgts}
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
  </form>

  {#if resultado}
    {@const r = resultado}
    <div class="grid gap-6 lg:sticky lg:top-4">
      <section aria-label="Você recebe da empresa">
        <CartaoResultado rotulo="Você recebe da empresa" valor={r.liquido}>
          {#if r.descontosExcedemBruto}
            <p class="mb-2 rounded-campo border-2 border-contorno bg-realce p-3 font-semibold">
              Os descontos são maiores que as verbas, então o acerto fica em R$ 0,00. Quem pede demissão e não cumpre
              o aviso pode ter descontado até um salário.
            </p>
          {/if}
          {#each r.verbas as verba, i (verba.chave)}
            {#if !verba.aplicavel && verba.explicacao === r.verbas[i - 1]?.explicacao}
              <!-- O terço repete a explicação da verba de cima: uma linha basta. -->
            {:else if !verba.aplicavel}
              <LinhaDetalhe rotulo={verba.rotulo} valor="não se aplica" inativa detalhe={verba.explicacao} />
            {:else if verba.valor > 0}
              <LinhaDetalhe
                rotulo={rotuloVerba(verba.chave, verba.rotulo, r.diasAvisoIndenizado)}
                valor={verba.valor}
                detalhe={verba.chave === 'avisoIndenizado' && aviso.valor === 'trabalhado'
                  ? `Seu aviso é de ${r.diasAviso} dias: você trabalha 30 e os outros ${r.diasAvisoIndenizado} são pagos como indenização.`
                  : DETALHES[verba.chave]}
              />
            {:else if verba.valor < 0}
              <LinhaDetalhe rotulo={verba.rotulo} valor={0 - verba.valor} negativo />
            {/if}
          {/each}
          <div class="mt-3 border-t-2 border-contorno pt-1">
            <LinhaDetalhe rotulo="Total das verbas" valor={r.bruto} />
            <LinhaDetalhe rotulo="Total de descontos" valor={r.descontos} negativo />
          </div>
          <p class="mt-3 text-sm text-suave">A empresa tem até 10 dias depois do fim do contrato para pagar.</p>
        </CartaoResultado>
      </section>

      <section aria-label="FGTS" class="cartao grid gap-1 p-4 sm:p-5">
        <h3 class="font-titulo text-xl">FGTS</h3>
        <LinhaDetalhe
          rotulo="Saldo do FGTS"
          valor={r.fgts.saldo}
          selo={r.fgts.estimado ? 'estimativa' : undefined}
          detalhe={r.fgts.estimado
            ? `${formatarPercentual(tabela.fgts.aliquota, 0)} do salário por mês trabalhado, sem juros nem correção. Informe o saldo do app FGTS para uma conta exata.`
            : undefined}
        />
        <LinhaDetalhe
          rotulo={fracaoMulta > 0 ? `Multa de ${formatarPercentual(fracaoMulta, 0)} do FGTS` : 'Multa do FGTS'}
          valor={r.fgts.multa}
          inativa={fracaoMulta === 0}
          detalhe={fracaoMulta > 0
            ? 'A empresa deposita na sua conta do FGTS.'
            : `Não há multa ${motivo.nome}.`}
        />
        <LinhaDetalhe
          rotulo="Quanto você pode sacar"
          valor={r.fgts.saque}
          inativa={r.fgts.saque === 0}
          detalhe={r.fgts.saque === 0
            ? `O saque não é liberado ${motivo.nome}. O dinheiro continua seu, na conta do FGTS.`
            : motivo.valor === 'acordo'
              ? `${formatarPercentual(tabela.fgts.saqueAcordo, 0)} do saldo, mais a multa.`
              : 'O saldo todo, mais a multa.'}
        />
        <p class="mt-3 rounded-campo border-2 border-contorno p-3 font-semibold" class:bg-realce={r.seguroDesemprego}>
          {#if r.seguroDesemprego}
            Você tem direito ao seguro-desemprego, desde que cumpra o tempo mínimo de trabalho exigido para o pedido.
          {:else}
            Não há seguro-desemprego {motivo.nome}.
          {/if}
        </p>
      </section>

      <div class="flex flex-wrap gap-3">
        <BotaoCopiar texto={textoCopiar} />
        <BotaoCompartilhar url={endereco} titulo="Minha rescisão" />
      </div>
    </div>
  {:else}
    <div class="hidden rounded-cartao border-2 border-dashed border-contorno p-6 text-suave lg:block">
      {#if erros.length > 0}
        Corrija o campo marcado no formulário para ver o resultado.
      {:else}
        Preencha o salário e as datas de admissão e de desligamento para ver o acerto e o FGTS.
      {/if}
    </div>
  {/if}
</div>
