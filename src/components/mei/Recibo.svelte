<script lang="ts">
  import Campo from './Campo.svelte';
  import { moeda } from '../../lib/calc/mei';
  import { formatarMoeda } from '../../lib/calc/dinheiro';
  const hoje = new Date();
  let data = $state(
    [
      hoje.getFullYear(),
      String(hoje.getMonth() + 1).padStart(2, '0'),
      String(hoje.getDate()).padStart(2, '0'),
    ].join('-'),
  );
  let pagador = $state(''),
    recebedor = $state(''),
    cidade = $state(''),
    motivo = $state(''),
    valor = $state('');
  let tela: HTMLCanvasElement;
  let ponteiro: number | undefined;
  let erro = $state(''),
    gerando = $state(false),
    assinou = $state(false);
  const total = $derived(moeda(valor));
  const pronto = $derived(
    !!(total && data && cidade.trim() && motivo.trim() && pagador.trim() && recebedor.trim()),
  );
  const descricao = $derived(motivo.trim().replace(/[.]+$/, ''));
  const dia = $derived(data.split('-').reverse().join('/'));
  function desenhar(evento: PointerEvent, iniciar = false) {
    if (iniciar) {
      if (!evento.isPrimary) return;
      ponteiro = evento.pointerId;
      tela.setPointerCapture(ponteiro);
    }
    if (ponteiro !== evento.pointerId) return;
    const contexto = tela.getContext('2d')!;
    const area = tela.getBoundingClientRect();
    const x = ((evento.clientX - area.left) * tela.width) / area.width;
    const y = ((evento.clientY - area.top) * tela.height) / area.height;
    contexto.lineWidth = 4;
    contexto.lineCap = 'round';
    if (iniciar) {
      contexto.beginPath();
      contexto.moveTo(x, y);
    } else {
      contexto.lineTo(x, y);
      contexto.stroke();
      assinou = true;
    }
  }
  function limpar() {
    tela.getContext('2d')!.clearRect(0, 0, tela.width, tela.height);
    assinou = false;
  }
  async function baixar() {
    if (!pronto || !total || gerando) return;
    gerando = true;
    erro = '';
    const dados = {
      pagador,
      recebedor,
      cidade,
      motivo: descricao,
      dia,
      total,
      assinatura: assinou ? tela.toDataURL() : '',
    };
    try {
      const { gerarRecibo } = await import('../../lib/recibo');
      const bytes = await gerarRecibo(dados);
      const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'recibo.pdf';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      erro = 'Falha ao gerar o PDF. Confira os dados e tente novamente.';
    } finally {
      gerando = false;
    }
  }
</script>

<div class="campos-mei">
  <Campo rotulo="Quem pagou" bind:valor={pagador} />
  <Campo rotulo="Quem recebeu" bind:valor={recebedor} />
  <Campo rotulo="Valor recebido (R$)" tipo="moeda" bind:valor />
  <label>Referente a<textarea rows="3" maxlength="300" bind:value={motivo}></textarea></label>
  <Campo rotulo="Cidade" bind:valor={cidade} maximo={60} />
  <label>Data do pagamento<input type="date" min="0001-01-01" max="9999-12-31" bind:value={data} /></label>
</div>
<div class="resumo-mei">
  <h2>Recibo de pagamento</h2>
  <strong>{formatarMoeda(total ?? 0)}</strong>
  <div>Recebi de {pagador || '________'} o valor acima referente a {descricao || '________'}.</div>
  <div>{cidade || '________'}, {dia}</div>
  <b>{recebedor || 'Nome do recebedor'}</b>
  <small>Assine no espaço abaixo ou deixe em branco para assinar depois.</small>
  <canvas
    width="960"
    height="280"
    bind:this={tela}
    aria-label="Assinatura opcional do recebedor"
    onpointerdown={(e) => desenhar(e, true)}
    onpointermove={(e) => desenhar(e)}
    onlostpointercapture={() => (ponteiro = undefined)}
  ></canvas>
  <button class="botao botao-claro" onclick={limpar}>Limpar assinatura</button>
  <button class="botao" disabled={!pronto || gerando} onclick={baixar}>
    {gerando ? 'Gerando…' : 'Baixar PDF'}
  </button>
  {#if !pronto}<small>Preencha os dados e informe um valor positivo.</small>{/if}
  {#if erro}<span role="alert">{erro}</span>{/if}
</div>
