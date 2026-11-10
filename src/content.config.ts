import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Um arquivo por ferramenta. Home, páginas de assunto, busca, relacionadas e sitemap
 * saem daqui. Ferramenta publicada sem FAQ, fontes ou data de atualização quebra o build.
 */
const ferramentas = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/ferramentas' }),
  schema: z
    .object({
      titulo: z.string().min(1),
      /** H1 da página, em tom de conversa: "Quanto cai na sua conta?" */
      tituloConversa: z.string().min(1),
      descricao: z.string().min(1).max(160),
      assunto: z.enum(['trabalho', 'mei', 'financas', 'documentos']),
      slug: z.string().regex(/^[a-z0-9-]+$/),
      /** Nome de um ícone Lucide. */
      icone: z.string().regex(/^[a-z0-9-]+$/),
      publicada: z.boolean(),
      /** Aparece em "Mais usadas" na home. */
      destaque: z.boolean(),
      ordem: z.number(),
      palavrasChave: z.array(z.string()),
      faq: z.array(z.object({ pergunta: z.string().min(1), resposta: z.string().min(1) })).optional(),
      fontes: z.array(z.object({ nome: z.string().min(1), url: z.url() })).optional(),
      atualizadoEm: z.coerce.date().optional(),
    })
    .superRefine((dados, ctx) => {
      if (!dados.publicada) return;
      if ((dados.faq?.length ?? 0) < 3) {
        ctx.addIssue({ code: 'custom', path: ['faq'], message: 'Ferramenta publicada precisa de pelo menos 3 perguntas frequentes.' });
      }
      if ((dados.fontes?.length ?? 0) < 1) {
        ctx.addIssue({ code: 'custom', path: ['fontes'], message: 'Ferramenta publicada precisa de pelo menos 1 fonte.' });
      }
      if (!dados.atualizadoEm) {
        ctx.addIssue({ code: 'custom', path: ['atualizadoEm'], message: 'Ferramenta publicada precisa da data de atualização.' });
      }
    }),
});

export const collections = { ferramentas };
