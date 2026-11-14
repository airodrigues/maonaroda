import { describe, it, expect } from 'vitest';
import { jsonLdFaq, jsonLdFerramenta, jsonLdOrganizacao, jsonLdTrilha } from './seo';

const URL_SALARIO = 'https://maonarodaweb.com.br/trabalho/salario-liquido/';

describe('dados estruturados', () => {
  it('ferramenta é um WebApplication gratuito em português', () => {
    const dados = jsonLdFerramenta({ titulo: 'Calculadora de salário líquido', descricao: 'Descubra.' }, URL_SALARIO);
    expect(dados).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Calculadora de salário líquido',
      description: 'Descubra.',
      url: URL_SALARIO,
      applicationCategory: 'FinanceApplication',
      inLanguage: 'pt-BR',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
    });
  });

  it('FAQ gera uma Question por item', () => {
    const dados = jsonLdFaq([
      { pergunta: 'P1?', resposta: 'R1.' },
      { pergunta: 'P2?', resposta: 'R2.' },
    ]);
    expect(dados['@context']).toBe('https://schema.org');
    expect(dados['@type']).toBe('FAQPage');
    expect(dados.mainEntity).toEqual([
      { '@type': 'Question', name: 'P1?', acceptedAnswer: { '@type': 'Answer', text: 'R1.' } },
      { '@type': 'Question', name: 'P2?', acceptedAnswer: { '@type': 'Answer', text: 'R2.' } },
    ]);
  });

  it('trilha numera a partir de 1', () => {
    const dados = jsonLdTrilha([
      { nome: 'Início', url: 'https://maonarodaweb.com.br/' },
      { nome: 'Trabalho e CLT', url: 'https://maonarodaweb.com.br/trabalho/' },
    ]);
    expect(dados['@context']).toBe('https://schema.org');
    expect(dados['@type']).toBe('BreadcrumbList');
    expect(dados.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Início', item: 'https://maonarodaweb.com.br/' },
      { '@type': 'ListItem', position: 2, name: 'Trabalho e CLT', item: 'https://maonarodaweb.com.br/trabalho/' },
    ]);
  });

  it('organização tem nome e endereço do site', () => {
    expect(jsonLdOrganizacao()).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Mão na Roda',
      url: 'https://maonarodaweb.com.br',
    });
  });
});
