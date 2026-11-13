// Imagens de compartilhamento (1200×630) geradas no build: Satori monta o SVG, Resvg vira PNG.
// As fontes vêm dos arquivos locais do @fontsource; nada é baixado da rede.
import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';

const LARGURA = 1200;
const ALTURA = 630;

/** Cor de um token de src/styles/global.css (a única fonte das cores do site). */
export function corDoToken(nome: string): string {
  const css = fs.readFileSync(path.join(process.cwd(), 'src/styles/global.css'), 'utf8');
  const cor = new RegExp(`--color-${nome}:\\s*(#[0-9a-fA-F]{6})`).exec(css)?.[1];
  if (!cor) throw new Error(`Token de cor inexistente: --color-${nome}`);
  return cor;
}

const AMARELO = corDoToken('marca');
const PRETO = corDoToken('tinta');

const pastaFontes = path.join(process.cwd(), 'node_modules/@fontsource/bricolage-grotesque/files');
const fonte = (peso: 400 | 800) =>
  fs.readFileSync(path.join(pastaFontes, `bricolage-grotesque-latin-${peso}-normal.woff`));
let fontes: { name: string; data: Buffer; weight: 400 | 800; style: 'normal' }[] | undefined;

export interface DadosOg {
  titulo: string;
  /** Linha da faixa de baixo: nome do assunto ou endereço do site. */
  rodape: string;
  /** Cor da faixa de baixo (cor do assunto). */
  cor: string;
}

/** Nó do Satori sem JSX. */
type No = { type: string; props: { style?: Record<string, unknown>; children?: No | No[] | string } };
const div = (style: Record<string, unknown>, children?: No | No[] | string): No => ({
  type: 'div',
  props: children === undefined ? { style } : { style, children },
});

export async function gerarImagemOg({ titulo, rodape, cor }: DadosOg): Promise<Buffer> {
  fontes ??= [
    { name: 'Bricolage', data: fonte(400), weight: 400, style: 'normal' },
    { name: 'Bricolage', data: fonte(800), weight: 800, style: 'normal' },
  ];
  const tamanhoTitulo = titulo.length > 48 ? 64 : titulo.length > 30 ? 76 : 92;

  const arvore = div(
    { width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: AMARELO, fontFamily: 'Bricolage', color: PRETO },
    [
      div({ display: 'flex', padding: '56px 72px 0', fontSize: 40, fontWeight: 800 }, 'mão na roda'),
      div(
        { display: 'flex', flex: 1, alignItems: 'center', padding: '0 72px', fontSize: tamanhoTitulo, fontWeight: 800, lineHeight: 1.05, letterSpacing: -1 },
        titulo,
      ),
      div(
        { display: 'flex', alignItems: 'center', height: 110, padding: '0 72px', background: cor, borderTop: `8px solid ${PRETO}`, fontSize: 34, fontWeight: 400 },
        rodape,
      ),
    ],
  );

  const svg = await satori(arvore as unknown as Parameters<typeof satori>[0], { width: LARGURA, height: ALTURA, fonts: fontes });
  return new Resvg(svg, { fitTo: { mode: 'width', value: LARGURA } }).render().asPng();
}
