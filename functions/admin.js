import { lerIndices, gravarIndice } from '../src/lib/indices.js';
import { painelIndices } from '../src/lib/painel-indices.js';
import { aplicarVisual, lerVisual, visuais } from './index.js';

const cabecalhos = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'same-origin',
};

function erro(status, mensagem) {
  return new Response(mensagem, { status, headers: cabecalhos });
}

async function autenticado(request, senha) {
  const recebido = request.headers.get('Authorization');
  if (!recebido) return false;
  const codificar = new TextEncoder();
  const chave = await crypto.subtle.generateKey({ name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
  const esperado = 'Basic ' + btoa('admin:' + senha);
  const assinatura = await crypto.subtle.sign('HMAC', chave, codificar.encode(esperado));
  return crypto.subtle.verify('HMAC', chave, assinatura, codificar.encode(recebido));
}

export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  if (url.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(url.hostname)) {
    return erro(403, 'Use HTTPS.');
  }
  if (!env.VISUAL || !/^[!-~]{24,}$/.test(env.SENHA_ADMIN ?? '')) {
    return erro(503, 'Painel indisponível.');
  }
  if (!(await autenticado(request, env.SENHA_ADMIN))) {
    return new Response('Login necessário.', {
      status: 401,
      headers: { ...cabecalhos, 'WWW-Authenticate': 'Basic realm="Mao na Roda"' },
    });
  }
  if (request.method === 'POST') {
    if (request.headers.get('Origin') !== url.origin) return erro(403, 'Origem inválida.');
    const form = new URLSearchParams(await request.text());
    if (form.has('indice')) {
      try {
        const problema = await gravarIndice(env, form);
        if (problema) return erro(400, problema);
        return new Response(null, {
          status: 303,
          headers: { ...cabecalhos, Location: '/admin/?indiceSalvo=1#indices' },
        });
      } catch {
        return erro(503, 'Falha ao atualizar o índice. Volte e tente novamente.');
      }
    }
    const opcao = form.get('visual');
    if (!Object.hasOwn(visuais, opcao)) return erro(400, 'Visual inválido.');
    try {
      await env.VISUAL.put('inicio', opcao);
    } catch {
      return erro(503, 'Falha ao salvar. Volte e tente novamente.');
    }
    return new Response(null, { status: 303, headers: { ...cabecalhos, Location: '/admin/?salvo=1' } });
  }
  if (request.method !== 'GET') return erro(405, 'Método inválido.');
  const previa = url.searchParams.get('previa');
  if (Object.hasOwn(visuais, previa)) {
    const pagina = aplicarVisual(await env.ASSETS.fetch(new URL('/', url)), previa);
    for (const [nome, valor] of Object.entries(cabecalhos)) pagina.headers.set(nome, valor);
    return pagina;
  }
  const ativo = await lerVisual(env);
  const indices = await lerIndices(env);
  const opcoes = Object.entries(visuais)
    .map(
      ([id, nome]) => `
    <article>
      <label>
        <input type="radio" name="visual" value="${id}" ${ativo === id ? 'checked' : ''}>
        <strong>${id.toUpperCase()} · ${nome}</strong>
        <img src="/visuais/${id}.webp" alt="">
      </label>
      <a href="?previa=${id}" target="_blank" rel="noopener">Ver prévia de ${nome} ↗</a>
    </article>`,
    )
    .join('');
  return new Response(
    `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Aparência • Mão na Roda</title>
<link rel="stylesheet" href="/visuais/painel.css"></head>
<body><main>
<header><b>Mão na Roda / Administração</b><a href="#indices">Índices econômicos</a><a href="/">Abrir site ↗</a></header>
<h1>Página inicial</h1>
<p>Layout ativo · <b>${visuais[ativo]}</b></p>
<form method="post" action="/admin/">
<fieldset><legend>Escolha o visual para todos os visitantes</legend>
<section>${opcoes}</section></fieldset>
<button>Salvar escolha</button>
${url.searchParams.has('salvo') ? '<p role="status">Alteração salva. A atualização pode levar alguns minutos.</p>' : ''}
</form>
${painelIndices(indices, url)}
</main></body></html>`,
    {
      headers: {
        ...cabecalhos,
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy':
          "default-src 'none'; style-src 'self'; img-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
      },
    },
  );
}
