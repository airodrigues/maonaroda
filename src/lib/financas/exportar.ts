import { formatarMoeda } from '../calc/dinheiro';
export interface Relatorio {
  titulo: string;
  descricao: string;
  colunas: string[];
  linhas: number[][];
}
export async function gerarArquivo(r: Relatorio, tipo: 'pdf' | 'xlsx') {
  let arquivo: Blob;
  if (tipo === 'xlsx') {
    const { default: escrever } = await import('write-excel-file/universal');
    const cabecalho = r.colunas.map((value) => ({
      value,
      fontWeight: 'bold' as const,
      backgroundColor: '#DAD3FF',
    }));
    const linhas = r.linhas.map((l) =>
      l.map((valor, i) => (i ? { value: valor / 100, format: '"R$" #,##0.00' } : valor)),
    );
    arquivo = await escrever([[r.titulo], [r.descricao], cabecalho, ...linhas], {
      columns: r.colunas.map((_, i) => ({ width: i ? 24 : 11 })),
    }).toBlob();
  } else {
    const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
    const pdf = await PDFDocument.create();
    const fonte = await pdf.embedFont(StandardFonts.Helvetica);
    const negrito = await pdf.embedFont(StandardFonts.HelveticaBold);
    const porPagina = 25;
    const largura = 785 / r.colunas.length;
    for (let inicio = 0; inicio < r.linhas.length; inicio += porPagina) {
      const pagina = pdf.addPage([842, 595]);
      pagina.drawText(r.titulo, { x: 28, y: 553, size: 18, font: negrito });
      pagina.drawText(r.descricao, { x: 28, y: 532, size: 10, font: fonte });
      pagina.drawRectangle({ x: 25, y: 495, width: 792, height: 24, color: rgb(0.89, 0.87, 1) });
      r.colunas.forEach((texto, i) =>
        pagina.drawText(texto, { x: 30 + i * largura, y: 503, size: 10, font: negrito }),
      );
      r.linhas.slice(inicio, inicio + porPagina).forEach((linha, j) =>
        linha.forEach((valor, i) => {
          const texto = i ? formatarMoeda(valor) : String(valor);
          const tamanho = Math.min(9, (9 * (largura - 6)) / fonte.widthOfTextAtSize(texto, 9));
          pagina.drawText(texto, { x: 30 + i * largura, y: 480 - j * 17, size: tamanho, font: fonte });
        }),
      );
      pagina.drawText(
        'Mão na Roda   /   Simulação   /   ' +
          (inicio / porPagina + 1) +
          ' de ' +
          Math.ceil(r.linhas.length / porPagina),
        { x: 28, y: 28, size: 9, font: fonte },
      );
    }
    arquivo = new Blob([new Uint8Array(await pdf.save())], { type: 'application/pdf' });
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(arquivo);
  link.download = 'simulacao-' + r.titulo.toLowerCase().replaceAll(' ', '-') + '.' + tipo;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
