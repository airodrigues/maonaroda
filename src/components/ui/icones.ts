// Ícones Lucide para os componentes Svelte (o Icone.astro só serve em página estática).
// O SVG entra no HTML como texto, decorativo: o nome acessível fica no botão.
import check from 'lucide-static/icons/check.svg?raw';
import copy from 'lucide-static/icons/copy.svg?raw';
import minus from 'lucide-static/icons/minus.svg?raw';
import plus from 'lucide-static/icons/plus.svg?raw';
import search from 'lucide-static/icons/search.svg?raw';
import share2 from 'lucide-static/icons/share-2.svg?raw';

function preparar(svg: string, tamanho = 20): string {
  return svg
    .replace(/<!--[\s\S]*?-->/g, '')
    // Só a tag <svg> perde tamanho e classe; <rect> e afins precisam dos próprios width/height.
    .replace(/<svg[^>]*>/, (tag) =>
      tag
        .replace(/\s(width|height|class)="[^"]*"/g, '')
        .replace('<svg', `<svg width="${tamanho}" height="${tamanho}" aria-hidden="true" focusable="false"`),
    )
    .trim();
}

export const ICONES = {
  check: preparar(check),
  copiar: preparar(copy),
  menos: preparar(minus),
  mais: preparar(plus),
  compartilhar: preparar(share2),
  busca: preparar(search, 24),
} as const;
