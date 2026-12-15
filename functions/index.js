export const visuais = { d: 'Baía', e: 'Miniaturas', f: 'Cartaz' };

export async function lerVisual(env) {
  const salvo = await env.VISUAL?.get('inicio');
  return Object.hasOwn(visuais, salvo) ? salvo : 'e';
}

export function aplicarVisual(resposta, visual) {
  const pagina = new HTMLRewriter()
    .on('html', {
      element(raiz) {
        raiz.setAttribute('data-visual', visual);
      },
    })
    .transform(resposta);
  pagina.headers.set('Cache-Control', 'no-store');
  pagina.headers.delete('ETag');
  return pagina;
}

export async function onRequestGet({ env, next }) {
  const [resposta, visual] = await Promise.all([next(), lerVisual(env).catch(() => 'e')]);
  return aplicarVisual(resposta, visual);
}
