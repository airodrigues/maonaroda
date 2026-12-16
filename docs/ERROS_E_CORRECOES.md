# Erros e correções

## Domínio antigo na documentação histórica

O domínio mudou no commit 688c4a5 após a redação da especificação e do plano. A configuração do site passou a usar maonarodaweb.com.br. Para evitar links desatualizados, consulte [SITE.url](../src/config.ts) ao preparar novas telas e materiais.

## Deslocamento da trilha no celular

A trilha de navegação em preço de venda e link de WhatsApp alternava entre uma e duas linhas durante o carregamento da Nunito. O Lighthouse registrou desempenho de 91. Abaixo de 640 px o nome da ferramenta agora ocupa uma linha própria, a miniatura reserva altura e largura e a fonte é pré-carregada. Ao incluir outra ferramenta, testar também a largura de 412 px com troca da fonte provisória pela definitiva.

## Imagem principal na opção E

A auditoria em celular identificou as miniaturas como o maior elemento visível, com renderização em 3,4 segundos em uma das execuções. O arquivo de 221 KB foi regenerado a partir da imagem original da galeria, em WebP de 680 px e 76 KB. Conferir o desempenho da home em cada atualização das imagens.

## Testes de navegador no Windows

Durante os testes de Finanças, o preview do Astro estava vinculado a `::1` e houve recusas de conexão com `localhost` em páginas diferentes. Os cinco casos passaram ao fixar `127.0.0.1` no preview e no Playwright. A verificação de requisições externas agora compara a origem completa configurada, incluindo porta. Se ocorrer falha de carregamento, conferir primeiro o endereço do servidor e as requisições do navegador.

## Exemplo de inscrição paulista de produtor rural

No [roteiro de SP](https://www.sintegra.gov.br/Cad_Estados/cad_SP.html), a conclusão do exemplo rural contém um zero extra. Usar os oito dígitos da demonstração, cuja soma ponderada é 91 e o resto é 3. Um teste cobre a máscara P-01100424.3/002. O segundo dígito empresarial usa pesos de 2 a 10 da direita para a esquerda, diferentes da sequência geral.

## Categoria com aparência antiga

Uma exceção em [assunto] excluía Trabalho do catálogo ilustrado. A lista de assuntos com tema próprio e as rotas da Cloudflare também omitiam Trabalho. A seleção agora deriva de ASSUNTOS. Para cada assunto, validar o catálogo, as ferramentas e as páginas derivadas com o KV local nas opções D, F e E. Conferir o campo publicada em toda a coleção antes de afirmar que o catálogo está completo.
