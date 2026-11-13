// Índice da busca: só as ferramentas publicadas. Gerado no build; o navegador baixa no primeiro foco da busca.
import type { APIRoute } from 'astro';
import { itemBusca, publicadas } from '../lib/ferramentas';

export const GET: APIRoute = async () =>
  new Response(JSON.stringify((await publicadas()).map(itemBusca)), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
