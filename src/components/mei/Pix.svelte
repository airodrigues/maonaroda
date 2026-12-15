<script lang="ts">
  import Campo from './Campo.svelte';
  import BotaoCopiar from '../ui/BotaoCopiar.svelte';
  import { pix } from '../../lib/calc/pix';
  import { moeda } from '../../lib/calc/mei';
  import { formatarMoeda } from '../../lib/calc/dinheiro';
  import QRCode from 'qrcode';
  let tipo = $state('email'),
    chave = $state(''),
    nome = $state(''),
    cidade = $state(''),
    valor = $state(''),
    descricao = $state('');
  const quantia = $derived(moeda(valor));
  const resultado = $derived.by(() => {
    if (!chave.trim() || !nome.trim() || !cidade.trim())
      return { erro: 'Informe a chave, o nome e a cidade para gerar o código.' };
    if (quantia === null || (valor.trim() && !quantia))
      return { erro: 'Informe um valor positivo ou deixe o campo vazio.' };
    try {
      return { codigo: pix(tipo, chave, nome, cidade, quantia, descricao) };
    } catch (erro) {
      return { erro: (erro as Error).message };
    }
  });
  let imagem = $state(''),
    falhou = $state(false);
  $effect(() => {
    const codigo = resultado.codigo;
    imagem = '';
    falhou = false;
    let atual = true;
    if (codigo)
      QRCode.toDataURL(codigo, { width: 720, margin: 4, errorCorrectionLevel: 'M' })
        .then((url) => {
          if (atual) imagem = url;
        })
        .catch(() => {
          if (atual) falhou = true;
        });
    return () => {
      atual = false;
    };
  });
</script>

<div class="campos-mei">
  <label>
    Tipo de chave<select bind:value={tipo}>
      <option value="email">E-mail</option><option value="cpf">CPF</option><option value="cnpj">
        CNPJ numérico
      </option>
      <option value="telefone">Telefone brasileiro</option><option value="aleatoria">Chave aleatória</option>
    </select>
  </label>
  <Campo rotulo="Chave Pix" bind:valor={chave} maximo={90} />
  <Campo rotulo="Nome do recebedor" bind:valor={nome} maximo={25} />
  <Campo rotulo="Cidade" bind:valor={cidade} maximo={15} />
  <Campo rotulo="Valor (R$) · opcional" tipo="moeda" bind:valor />
  <Campo rotulo="Descrição (opcional)" bind:valor={descricao} maximo={72} />
</div>
<div class="resumo-mei impressao-pix">
  <h2>Pagamento via Pix</h2>
  {#if resultado.codigo && imagem}
    <img src={imagem} width="720" height="720" alt="QR Code Pix para pagamento" />
    <b>{nome} · {quantia ? formatarMoeda(quantia) : 'Valor livre'}</b>
    <label>Pix Copia e Cola<textarea readonly rows="4" value={resultado.codigo}></textarea></label>
    <BotaoCopiar texto={resultado.codigo} rotulo="Copiar código" />
    <a class="botao botao-claro" href={imagem} download="pix.png">Baixar PNG</a>
    <button class="botao botao-claro" onclick={() => window.print()}>Imprimir</button>
    <small>Confira a chave e o destinatário no app do banco. O código contém a chave informada.</small>
  {:else}<span aria-live="polite">
      {resultado.erro ?? (falhou ? 'Falha ao gerar a imagem. Tente novamente.' : 'Gerando imagem…')}
    </span>{/if}
</div>
