import { onRequestGet as pagina } from '../index.js';
import { lerIndices } from '../../src/lib/indices.js';

export async function onRequestGet(contexto) {
  if (new URL(contexto.request.url).pathname === '/financas/indices.json') {
    try {
      return Response.json(await lerIndices(contexto.env), { headers: { 'Cache-Control': 'no-store' } });
    } catch {
      return new Response('Índices indisponíveis', { status: 503 });
    }
  }
  return pagina(contexto);
}
