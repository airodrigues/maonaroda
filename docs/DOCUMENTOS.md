# Documentos e fiscal

O [ciclo 4](superpowers/specs/2026-11-10-maonaroda-fundacao-clt-design.md) e a [coleção](../src/content/ferramentas/) definem as sete [páginas Astro](../src/pages/documentos/). Os [componentes](../src/components/documentos/) usam os [motores locais](../src/lib/documentos/).

## Escopo

| Rota | Entrega e conferência |
| --- | --- |
| cpf | Gerar e conferir dígitos. Preservar zeros à esquerda e rejeitar sequências repetidas. |
| cnpj | Gerar e conferir os formatos numérico e alfanumérico. Testar letras e dígitos com os [arquivos de referência da Receita](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/documentos-tecnicos/cnpj). |
| pis-pasep | Conferir e gerar números para testes de PIS, Pasep, NIS e NIT. |
| cnh | Trabalhar com o registro da CNH. Explicar a diferença para o código de segurança e indicar a [consulta oficial](https://www.gov.br/pt-br/servicos/validar-cnh). |
| inscricao-estadual | Seleção de UF para gerar e validar. As regras de cada uma das 27 UFs usam referências do [Sintegra](https://www.sintegra.gov.br/insc_est.html) e respectivas Sefaz. |
| chave-nfe | Conferir 44 posições, modelo e dígito. Exibir UF, mês e ano, identificação do emitente, modelo, série, número e tipo de emissão. Consultar o [manual da NF-e](https://www.nfe.fazenda.gov.br/portal/exibirArquivo.aspx?AspxAutoDetectCookieSupport=1&conteudo=nebWFce4X9o%3D#page=131) e [documentação do CT-e e nota conjunta sobre CNPJ alfanumérico](https://dfe-portal.svrs.rs.gov.br/CTe/Documentos). |
| ofx-para-excel | Ler [OFX](https://financialdataexchange.org/about-fdx/ofx-work-group/) 1.x e 2.x de conta e cartão. Prévia, entradas, saídas, resultado do período e download XLSX ou CSV. Reaproveitar a biblioteca de Finanças. |

## Decisões aprovadas em 15/12/2026

1. Nos cinco geradores, oferecer geração e validação individual e em lote de até 1.000 registros por vez, com máscara opcional, cópia, CSV e JSON. Identificar erros por linha e evitar repetições na geração.
2. Manter os dados só na memória do navegador, sem histórico ou envio. Avisar que números gerados para testes podem coincidir com cadastros reais. A conferência matemática não comprova existência, titularidade, situação ou autenticidade.
3. Leitor fiscal com colagem e separação visual dos campos, incluindo suporte ao CNPJ alfanumérico. Acesso manual aos portais oficiais sem encaminhar a chave.
4. Conversão de um OFX por vez, separando contas e moedas, sinalizando possíveis duplicatas sem excluir lançamentos. Usar centavos inteiros, proteger textos contra fórmulas em planilhas e informar falhas de leitura sem descartar dados silenciosamente.

## Manutenção

- [Regras estaduais](../src/lib/documentos/estadual.ts) concentram máscaras, tamanhos, prefixos de geração e exceções de cálculo. Os prefixos de validação são independentes. Ver [casos de teste](../src/lib/documentos/documentos.test.ts) com exemplo e alteração de dígito por UF. Preservar como texto, inclusive na entrada e saída do lote.
- Na revisão de 15/12/2026, o [roteiro de MS](https://www.sintegra.gov.br/Cad_Estados/cad_MS.html) inclui 28 e 50. O [CGF do CE](https://sefazlegis.sefaz.ce.gov.br/api/openFile?id=4d27e0db-d119-4c4e-b262-5dc494534c4d) usa 06 e 07. Conferir as exceções do AP por faixa, os módulos da BA, os formatos antigos de PE, RO, MT, RN e TO e o produtor rural em SP. As referências oficiais são para conferência manual, sem consulta de cadastro pelo site.
- [Leitura e exportação](../src/lib/documentos/ofx.ts) para extratos bancários e de cartão com blocos STMTRS ou CCSTMTRS, moeda, conta e movimentos com data e valor. Limites de 5 MB e 20.000 lançamentos por arquivo. A prévia mostra até 100 por extrato. Os totais e arquivos usam todos os lançamentos. Repetição de FITID ou, na falta dele, coincidência de data, valor e descrição gera aviso. Usar dados sintéticos e verificar o Excel como arquivo ZIP com células numéricas e textos sem fórmulas.
- Ao revisar a [interface](UI.md), rodar os [fluxos de navegador](../tests/e2e/documentos.spec.ts), conferir tráfego, downloads, busca e sitemap. O catálogo ocupa a última categoria antes vazia do projeto. O teste de SEO deve encontrar as sete rotas. A suíte completa inclui o catálogo e as ferramentas no Lighthouse.
