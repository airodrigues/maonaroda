import fs from 'node:fs';
import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const SITE = 'https://maonarodaweb.com.br';

/**
 * Assuntos com pelo menos uma ferramenta publicada, lidos do cabeçalho dos Markdown.
 * Os demais têm página com noindex e ficam fora do sitemap (a coleção de conteúdo
 * não está disponível aqui, por isso a leitura direta).
 */
function assuntosPublicados() {
  const pasta = new URL('./src/content/ferramentas/', import.meta.url);
  const publicados = new Set();
  for (const arquivo of fs.readdirSync(pasta)) {
    if (!arquivo.endsWith('.md')) continue;
    const texto = fs.readFileSync(new URL(arquivo, pasta), 'utf8');
    const cabecalho = /^---\r?\n([\s\S]*?)\r?\n---/.exec(texto)?.[1] ?? '';
    const assunto = /^assunto:\s*(\S+)/m.exec(cabecalho)?.[1];
    if (assunto && /^publicada:\s*true\s*$/m.test(cabecalho)) publicados.add(assunto);
  }
  return publicados;
}

const ASSUNTOS = ['trabalho', 'mei', 'financas', 'documentos'];
const publicados = assuntosPublicados();
const assuntosSemFerramenta = ASSUNTOS.filter((a) => !publicados.has(a)).map((a) => `${SITE}/${a}/`);

export default defineConfig({
  site: SITE,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    svelte(),
    sitemap({
      filter: (pagina) => !pagina.includes('/dev/') && !pagina.includes('/404') && !assuntosSemFerramenta.includes(pagina),
    }),
  ],
  vite: { plugins: [tailwindcss()] },
  // Sem blocos de código no conteúdo; o realce (Shiki) usaria estilos embutidos que a CSP barra.
  markdown: { syntaxHighlight: false },
  security: {
    // CSP por página, numa <meta>, com o hash de cada script e estilo embutido (tema, ilhas do Svelte).
    // public/_headers repete as origens e acrescenta o que só vale em cabeçalho (frame-ancestors).
    csp: {
      algorithm: 'SHA-256',
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self' data:", // o Vite embute os subconjuntos pequenos das fontes como data:
        "connect-src 'self' https://cloudflareinsights.com",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
      scriptDirective: { resources: ["'self'", 'https://static.cloudflareinsights.com'] },
      // Atributos style="" (largura da barra de proporção) não têm como levar hash.
      styleDirective: { resources: ["'self'", { resource: "'unsafe-inline'", kind: 'attribute' }] },
    },
  },
});
