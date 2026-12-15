export type AssuntoSlug = 'trabalho' | 'mei' | 'financas' | 'documentos';

export interface Assunto {
  slug: AssuntoSlug;
  nome: string;
  /** Classe do token de cor do assunto. */
  cor: string;
  /** Ícone Lucide do assunto. */
  icone: string;
  /** Uma linha, usada em cartões e na descrição da página. */
  descricao: string;
  /** Parágrafo de abertura da página do assunto. */
  intro: string;
}

export const ASSUNTOS: Assunto[] = [
  {
    slug: 'trabalho',
    nome: 'Trabalho e CLT',
    cor: 'bg-assunto-trabalho',
    icone: 'briefcase',
    descricao: 'Salário líquido, 13º, férias e rescisão para quem trabalha de carteira assinada.',
    intro:
      'Contas de quem trabalha de carteira assinada: quanto cai na conta no fim do mês, quanto vem de 13º e de férias e o que você recebe se sair do emprego. Tudo com as regras de 2026 e a conta aberta, linha por linha.',
  },
  {
    slug: 'mei',
    nome: 'MEI e negócios',
    cor: 'bg-assunto-mei',
    icone: 'store',
    descricao: 'Calcule preços, limite do MEI, contratações e retenções. Gere Pix, recibos e links de WhatsApp.',
    intro:
      'Ferramentas para quem trabalha por conta própria ou toca um pequeno negócio: formar preço, acompanhar o limite do MEI, cobrar por Pix e emitir recibo sem complicação.',
  },
  {
    slug: 'financas',
    nome: 'Finanças do dia a dia',
    cor: 'bg-assunto-financas',
    icone: 'coins',
    descricao: 'Porcentagem, juros, financiamento, conta de luz e as contas que aparecem toda semana.',
    intro:
      'As contas que aparecem toda semana: se compensa álcool ou gasolina, quanto rende um investimento, quanto fica a parcela do financiamento ou o reajuste do aluguel.',
  },
  {
    slug: 'documentos',
    nome: 'Documentos e fiscal',
    cor: 'bg-assunto-documentos',
    icone: 'file-check',
    descricao: 'Validar e gerar CPF, CNPJ e outros números, ler chave de nota fiscal e converter extrato.',
    intro:
      'Ferramentas para quem lida com cadastro, nota fiscal e extrato: validar e gerar números de documentos para testes, ler a chave de uma nota e converter arquivos do banco.',
  },
];

export function usaCatalogo(caminho: string): boolean {
  return caminho.startsWith('/mei/') || caminho.startsWith('/financas/') || caminho.startsWith('/documentos/');
}

export function assuntoPorSlug(slug: string): Assunto | undefined {
  return ASSUNTOS.find((a) => a.slug === slug);
}
