<script lang="ts">
  import { TRABALHO_2026 as regras } from '../../data/legal/2026';
  import {
    calcularBolsa,
    calcularComparacao,
    calcularFundo,
    calcularHoras,
    calcularSeguro,
  } from '../../lib/calc/trabalho';
  import { parseMoeda, formatarMoeda as moeda } from '../../lib/calc/dinheiro';
  let { tipo }: { tipo: string } = $props();
  let pedido = $state(1),
    aprendiz = $state(false);
  let janela = $derived(regras.seguro.pedidos[pedido - 1]!);
  type Resultado = { titulo: string; valor: string; linhas: [string, string][]; nota: string };
  let resultado = $state<Resultado>(),
    erro = $state('');
  function limpar() {
    resultado = undefined;
    erro = '';
  }
  function calcular(form: HTMLFormElement) {
    limpar();
    const dados = new FormData(form);
    function valor(id: string) {
      const s = String(dados.get(id) ?? '').trim();
      const v = parseMoeda(s);
      if (v === null)
        throw Error('Confira os valores em reais. Use até duas casas decimais e no máximo R$ 10 milhões.');
      return v;
    }
    function n(id: string) {
      const s = String(dados.get(id) ?? '').trim();
      if (!/^\d+(?:[.,]\d{1,2})?$/.test(s))
        throw Error(
          'Preencha os campos numéricos com valores positivos ou zero. Use até duas casas decimais.',
        );
      return Number(s.replace(',', '.'));
    }
    try {
      if (tipo === 'clt-vs-pj') {
        const meses = n('meses'),
          beneficios = valor('beneficios'),
          custos = valor('custos');
        const r = calcularComparacao(
          valor('salario'),
          n('dependentes'),
          beneficios,
          valor('nota'),
          meses,
          n('taxa'),
          custos,
        );
        resultado = {
          titulo: r.diferenca === 0 ? 'Empate no ano' : (r.diferenca > 0 ? 'PJ' : 'CLT') + ' a mais por ano',
          valor: moeda(Math.abs(r.diferenca)),
          linhas: [
            ['CLT com benefícios', moeda(r.clt)],
            ['11 salários líquidos', moeda(r.mensal * 11)],
            ['Férias líquidas com ⅓', moeda(r.ferias)],
            ['13º líquido', moeda(r.gratificacao)],
            ['Benefícios no ano', moeda(beneficios * 12)],
            ['PJ líquido anual', moeda(r.pj)],
            ['Impostos PJ', moeda(r.impostos)],
            ['Custos PJ no ano', moeda(custos * 12)],
            ['Nota mensal para empatar (aprox.)', moeda(r.equivalente)],
          ],
          nota: 'O FGTS não entra na renda disponível. No cenário PJ, os custos continuam nos meses sem faturamento.',
        };
      } else if (tipo === 'horas-extras') {
        const r = calcularHoras(
          valor('salario'),
          n('divisor'),
          n('diurnas'),
          n('normais'),
          n('noturnas'),
          n('extra'),
          n('adicional'),
          n('uteis'),
          n('folgas'),
        );
        resultado = {
          titulo: 'Acréscimo bruto no mês',
          valor: moeda(r.total),
          linhas: [
            ['Hora normal', moeda(r.hora)],
            ['Extras diurnas', moeda(r.extras)],
            ['Adicional noturno regular', moeda(r.noturno)],
            ['Extras noturnas com adicional', moeda(r.extrasNoite)],
            ['Reflexo no descanso (DSR)', moeda(r.dsr)],
          ],
          nota: 'Estimativa para trabalho urbano com horas habituais, antes de INSS e IRRF.',
        };
      } else if (tipo === 'seguro-desemprego') {
        const salarios = ['ultimo', 'anterior', 'terceiro']
          .filter((id) => id === 'ultimo' || String(dados.get(id)).trim())
          .map(valor);
        const r = calcularSeguro(salarios, pedido, n('recentes'), n('meses'));
        resultado = {
          titulo: r.parcelas ? 'Total estimado' : 'Carência insuficiente',
          valor: moeda(r.total),
          linhas: [
            ['Salário médio', moeda(r.media)],
            ['Parcelas', String(r.parcelas)],
            ...(r.parcelas
              ? ([
                  ['Valor pela tabela', moeda(r.base)],
                  ['Parcela arredondada', moeda(r.parcela)],
                ] as [string, string][])
              : []),
          ],
          nota: r.parcelas
            ? 'Simulação para trabalhador formal dispensado sem justa causa. A análise dos demais requisitos cabe ao Ministério do Trabalho.'
            : 'São necessários pelo menos ' +
              janela.minimo +
              ' meses com salário nos últimos ' +
              janela.janela +
              ' meses.',
        };
      } else if (tipo === 'fgts') {
        const meses = n('meses'),
          decimos = n('decimos');
        const r = calcularFundo(valor('saldo'), valor('salario'), meses, decimos, aprendiz);
        resultado = {
          titulo: 'Saldo em ' + meses + ' meses',
          valor: moeda(r.saldo),
          linhas: [
            ['Depósito mensal', moeda(r.mensal)],
            ['Depósitos em salários', moeda(r.mensal * meses)],
            ['Depósitos em 13º', moeda(r.mensal * decimos)],
            ['Saque-aniversário hoje', moeda(r.saque)],
            ['Saque no saldo projetado', moeda(r.futuro)],
          ],
          nota: 'Cenários independentes. O saldo projetado não desconta saques nem inclui juros, correção, distribuição de resultados ou depósitos sobre o terço de férias.',
        };
      } else {
        const r = calcularBolsa(
          valor('bolsa'),
          n('base'),
          n('pagos'),
          valor('diaria'),
          n('viagens'),
          n('meses'),
          n('usados'),
        );
        resultado = {
          titulo: 'Bolsa e transporte no mês',
          valor: moeda(r.total),
          linhas: [
            ['Bolsa proporcional', moeda(r.bolsa)],
            ['Auxílio-transporte', moeda(r.transporte)],
            ['Recesso disponível', r.dias.toLocaleString('pt-BR') + ' dias'],
            ['Valor do recesso', moeda(r.recesso)],
          ],
          nota: 'O valor do recesso é uma referência separada. Ele não é somado ao pagamento do mês.',
        };
      }
    } catch (e) {
      erro = (e as Error).message;
    }
  }
</script>

{#snippet campo(id: string, rotulo: string, inicial: string | number = '', inteiro = false)}
  <label>
    {rotulo}<input
      {id}
      name={id}
      value={inicial}
      inputmode={inteiro ? 'numeric' : 'decimal'}
      autocomplete="off"
      placeholder={inteiro ? '0' : '0,00'}
      maxlength="18"
    />
  </label>
{/snippet}
<form
  method="dialog"
  class="campos-mei"
  oninput={limpar}
  onsubmit={(e) => {
    e.preventDefault();
    calcular(e.currentTarget);
  }}
  onreset={() => {
    limpar();
    pedido = 1;
    aprendiz = false;
  }}
>
  {#if tipo === 'clt-vs-pj'}
    <h2>Proposta CLT</h2>
    {@render campo('salario', 'Salário bruto mensal (R$)')}
    {@render campo('dependentes', 'Dependentes', 0, true)}
    {@render campo('beneficios', 'Benefícios líquidos por mês (R$)', 0)}
    <h2>Proposta PJ</h2>
    {@render campo('nota', 'Faturamento por mês ativo (R$)')}
    {@render campo('meses', 'Meses faturados no ano', 11, true)}
    {@render campo('taxa', 'Impostos efetivos sobre as notas (%)')}
    {@render campo('custos', 'Custos fixos mensais (R$)', 0)}
    <small>Inclua contador, previdência e outros gastos que a taxa sobre as notas não cobre.</small>
  {:else if tipo === 'horas-extras'}
    <h2>Jornada do mês</h2>
    {@render campo('salario', 'Salário base (R$)')}
    {@render campo('divisor', 'Divisor mensal em horas', 220, true)}
    {@render campo('diurnas', 'Horas extras diurnas', 0)}
    {@render campo('normais', 'Horas noturnas regulares', 0)}
    {@render campo('noturnas', 'Horas extras noturnas', 0)}
    <small>
      Use horas de relógio sem repetir períodos. Para 1h30, digite 1,5. A redução noturna é automática.
    </small>
    {@render campo('extra', 'Adicional de hora extra (%)', regras.horas.extra)}
    {@render campo('adicional', 'Adicional noturno (%)', regras.horas.noturno)}
    {@render campo('uteis', 'Dias úteis para o DSR', 24, true)}
    {@render campo('folgas', 'Descansos e feriados', 4, true)}
  {:else if tipo === 'seguro-desemprego'}
    <h2>Histórico de trabalho formal</h2>
    <label>
      Solicitação<select bind:value={pedido} onchange={limpar}>
        <option value={1}>Primeira</option><option value={2}>Segunda</option><option value={3}>
          Terceira ou posterior
        </option>
      </select>
    </label>
    {#key pedido}
      {@render campo('recentes', 'Meses com salário nos últimos ' + janela.janela, janela.minimo, true)}
      {@render campo('meses', 'Meses de vínculo nos últimos ' + regras.seguro.periodo, janela.minimo, true)}
    {/key}
    <small>Informe os meses válidos ainda não usados em outro pedido. Confira os valores sugeridos.</small>
    {@render campo('ultimo', 'Último salário bruto (R$)')}
    {@render campo('anterior', 'Penúltimo salário (R$)')}
    {@render campo('terceiro', 'Antepenúltimo salário (R$)')}
    <small>Use salários de meses completos. Deixe em branco somente os que não existirem.</small>
  {:else if tipo === 'fgts'}
    <h2>Saldo e depósitos</h2>
    {@render campo('saldo', 'Saldo total das contas (R$)', 0)}
    {@render campo('salario', 'Salário bruto mensal (R$)', 0)}
    {@render campo('meses', 'Meses de projeção', 12, true)}
    {@render campo('decimos', '13º integrais no período', 0, true)}
    <label class="marcar">
      <input type="checkbox" bind:checked={aprendiz} onchange={limpar} /> Contrato de aprendiz
    </label>
    <small>Para simular só o saque atual, informe o saldo e deixe o salário em zero.</small>
  {:else}
    <h2>Bolsa e deslocamento</h2>
    {@render campo('bolsa', 'Bolsa mensal (R$)')}
    {@render campo('base', 'Dias de referência do mês', 22, true)}
    {@render campo('pagos', 'Dias remunerados', 22, true)}
    {@render campo('diaria', 'Transporte por dia (R$)', 0)}
    {@render campo('viagens', 'Dias com deslocamento', 0, true)}
    <h2>Recesso</h2>
    {@render campo('meses', 'Meses completos de estágio', 0, true)}
    {@render campo('usados', 'Dias de recesso já usados', 0)}
  {/if}
  <div class="flex flex-wrap gap-3">
    <button class="botao flex-1" type="submit">Calcular</button><button
      class="botao botao-claro"
      type="reset"
    >
      Limpar
    </button>
  </div>
  {#if erro}<p class="font-semibold text-erro" role="alert">{erro}</p>{/if}
</form>
<section class="resumo-mei lg:sticky lg:top-4" aria-label="Resultado" aria-live="polite">
  {#if resultado}
    <h2>{resultado.titulo}</h2>
    <strong>{resultado.valor}</strong>
    {#each resultado.linhas as [nome, v]}<p>{nome}<b>{v}</b></p>{/each}
    <small>{resultado.nota}</small>
  {:else}
    <h2>Resultado</h2>
    <span>Confira os campos e toque em Calcular para ver a conta detalhada.</span>
    <small>Os dados ficam no seu navegador.</small>
  {/if}
</section>
