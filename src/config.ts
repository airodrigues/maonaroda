interface ConfigSite {
  nome: string;
  url: string;
  anuncios: boolean;
  anoVigente: number;
  /**
   * Token do Cloudflare Web Analytics (medição sem cookies). Vazio: nenhum script de
   * medição é carregado. Ver docs/publicacao.md.
   */
  analyticsToken?: string;
}

export const SITE: ConfigSite = {
  nome: 'Mão na Roda',
  url: 'https://maonaroda.com.br',
  anuncios: false,
  anoVigente: 2026,
};
