import { SITE } from '../config';

/** Dados estruturados (JSON-LD, schema.org) que o Base.astro coloca no <head>. */

const CONTEXTO = 'https://schema.org';

export function jsonLdFerramenta(f: { titulo: string; descricao: string }, url: string) {
  return {
    '@context': CONTEXTO,
    '@type': 'WebApplication',
    name: f.titulo,
    description: f.descricao,
    url,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Qualquer navegador',
    inLanguage: 'pt-BR',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
  };
}

export function jsonLdFaq(faq: readonly { pergunta: string; resposta: string }[]) {
  return {
    '@context': CONTEXTO,
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.pergunta,
      acceptedAnswer: { '@type': 'Answer', text: item.resposta },
    })),
  };
}

export function jsonLdTrilha(itens: readonly { nome: string; url: string }[]) {
  return {
    '@context': CONTEXTO,
    '@type': 'BreadcrumbList',
    itemListElement: itens.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.nome, item: item.url })),
  };
}

export function jsonLdOrganizacao() {
  return {
    '@context': CONTEXTO,
    '@type': 'Organization',
    name: SITE.nome,
    url: SITE.url,
    logo: `${SITE.url}/favicon.svg`,
  };
}

/** Imagem de compartilhamento de uma rota: "/" → "/og/index.png"; "/trabalho/rescisao/" → "/og/trabalho/rescisao.png". */
export function caminhoOg(rota: string): string {
  const limpo = rota.replace(/^\/+|\/+$/g, '');
  return `/og/${limpo || 'index'}.png`;
}
