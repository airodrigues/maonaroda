// Uma imagem de compartilhamento por página: /og/{rota}.png (ver caminhoOg em src/lib/seo.ts).
import type { APIRoute } from 'astro';
import { listarFaixas } from '../../data/faixas-salariais';
import { ASSUNTOS } from '../../data/assuntos';
import { tabelaVigente } from '../../data/legal';
import { publicadas, urlFerramenta } from '../../lib/ferramentas';
import { corDoToken, gerarImagemOg, type DadosOg } from '../../lib/og';
import { caminhoOg } from '../../lib/seo';

const ENDERECO = 'maonarodaweb.com.br';

export async function getStaticPaths() {
  const marca = corDoToken('marca');
  const corDe = (assunto: string) => corDoToken(`assunto-${assunto}`);
  const nomeDe = (assunto: string) => ASSUNTOS.find((a) => a.slug === assunto)?.nome ?? ENDERECO;
  const tabela = tabelaVigente();

  const paginas: { rota: string; dados: DadosOg }[] = [
    { rota: '/', dados: { titulo: 'Calculadoras grátis, sem cadastro', rodape: ENDERECO, cor: marca } },
    { rota: '/padrao/', dados: { titulo: 'Resolva a burocracia em 10 segundos', rodape: ENDERECO, cor: marca } },
    { rota: '/sobre/', dados: { titulo: 'Sobre o Mão na Roda', rodape: ENDERECO, cor: marca } },
    { rota: '/metodologia/', dados: { titulo: 'Como conferimos as regras', rodape: ENDERECO, cor: marca } },
    { rota: '/privacidade/', dados: { titulo: 'Privacidade: seus dados ficam com você', rodape: ENDERECO, cor: marca } },
    ...ASSUNTOS.map((a) => ({ rota: `/${a.slug}/`, dados: { titulo: a.nome, rodape: ENDERECO, cor: corDe(a.slug) } })),
    ...(await publicadas()).map((f) => ({
      rota: urlFerramenta(f),
      dados: { titulo: `${f.titulo} ${tabela.ano}`, rodape: nomeDe(f.assunto), cor: corDe(f.assunto) },
    })),
    ...listarFaixas(tabela).map((faixa) => ({
      rota: `/trabalho/salario-liquido/${faixa.slug}/`,
      dados: {
        titulo: `Salário líquido ${faixa.slug === 'salario-minimo' ? 'do salário mínimo' : `de ${faixa.rotulo}`} em ${tabela.ano}`,
        rodape: nomeDe('trabalho'),
        cor: corDe('trabalho'),
      },
    })),
  ];

  return paginas.map(({ rota, dados }) => ({
    params: { slug: caminhoOg(rota).replace(/^\/og\//, '').replace(/\.png$/, '') },
    props: dados,
  }));
}

export const GET: APIRoute = async ({ props }) => {
  const png = await gerarImagemOg(props as DadosOg);
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
