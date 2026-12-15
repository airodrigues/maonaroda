import { PDFDocument } from 'pdf-lib';
import { formatarMoeda, type Centavos } from './calc/dinheiro';

interface Dados {
  pagador: string;
  recebedor: string;
  total: Centavos;
  dia: string;
  cidade: string;
  motivo: string;
  assinatura: string;
}

// A imagem local preserva acentos e caracteres fora do alfabeto latino.
export async function gerarRecibo(dados: Dados) {
  const folha = document.createElement('canvas');
  folha.width = 1785;
  folha.height = 2526;
  const ctx = folha.getContext('2d')!;
  ctx.scale(3, 3);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, 595, 842);
  ctx.fillStyle = '#182037';
  ctx.fillRect(46, 50, 503, 4);
  ctx.font = 'bold 26px Arial';
  ctx.fillText('Recibo de pagamento', 46, 100);
  ctx.fillStyle = '#eceef6';
  ctx.fillRect(46, 127, 503, 68);
  ctx.fillStyle = '#182037';
  ctx.fillText(formatarMoeda(dados.total), 65, 170);
  ctx.font = '15px Arial';
  let y = 243;
  function escrever(texto: string) {
    let linha = '';
    for (const palavra of texto.trim().split(/\s+/)) {
      if (linha && ctx.measureText(linha + ' ' + palavra).width > 495) {
        ctx.fillText(linha, 46, y);
        y += 22;
        linha = '';
      }
      if (linha) linha += ' ';
      for (const letra of palavra) {
        if (ctx.measureText(linha + letra).width > 495) {
          ctx.fillText(linha, 46, y);
          y += 22;
          linha = '';
        }
        linha += letra;
      }
    }
    ctx.fillText(linha, 46, y);
    y += 36;
  }
  escrever('Recebi de ' + dados.pagador + ' o valor acima referente a ' + dados.motivo + '.');
  escrever(dados.cidade + ', ' + dados.dia);
  if (dados.assinatura) {
    const imagem = new Image();
    imagem.src = dados.assinatura;
    await imagem.decode();
    ctx.drawImage(imagem, 147, 585, 300, 87);
  }
  ctx.fillRect(110, 675, 375, 1);
  ctx.textAlign = 'center';
  ctx.fillText(dados.recebedor, 297, 699, 480);
  ctx.font = '12px Arial';
  ctx.fillText('Assinatura do recebedor', 297, 719);
  const pdf = await PDFDocument.create();
  const pagina = pdf.addPage([595, 842]);
  pagina.drawImage(await pdf.embedPng(folha.toDataURL()), { x: 0, y: 0, width: 595, height: 842 });
  return pdf.save();
}
