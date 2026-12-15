# Documentos e fiscal

O [ciclo 4](superpowers/specs/2026-11-10-maonaroda-fundacao-clt-design.md) e a [coleção](../src/content/ferramentas/) preveem sete rotas sob `/documentos/`. Proposta para implementação após aprovação.

## Escopo

| Rota | Entrega e conferência |
| --- | --- |
| cpf | Gerar e conferir dígitos. Preservar zeros à esquerda e rejeitar sequências repetidas. |
| cnpj | Gerar e conferir os formatos numérico e alfanumérico. Testar letras e dígitos com os [arquivos de referência da Receita](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/documentos-tecnicos/cnpj). |
| pis-pasep | Conferir e gerar números para testes de PIS, Pasep, NIS e NIT. |
| cnh | Trabalhar com o registro da CNH. Explicar a diferença para o código de segurança e indicar a [consulta oficial](https://www.gov.br/pt-br/servicos/validar-cnh). |
| inscricao-estadual | Seleção de UF para gerar e validar. Documentar formatos, prefixos, exceções e exemplos de cada uma das 27 UFs com [Sintegra](https://www.sintegra.gov.br/insc_est.html) e respectivas Sefaz. |
| chave-nfe | Conferir 44 posições, modelo e dígito. Exibir UF, mês e ano, identificação do emitente, modelo, série, número e tipo de emissão. Conferir [manual da NF-e](https://www.nfe.fazenda.gov.br/portal/exibirArquivo.aspx?AspxAutoDetectCookieSupport=1&conteudo=nebWFce4X9o%3D#page=131) e [documentação do CT-e e nota conjunta sobre CNPJ alfanumérico](https://dfe-portal.svrs.rs.gov.br/CTe/Documentos). |
| ofx-para-excel | Ler [OFX](https://financialdataexchange.org/about-fdx/ofx-work-group/) 1.x e 2.x de conta e cartão. Prévia, entradas, saídas, resultado do período e download XLSX ou CSV. Reaproveitar a biblioteca de Finanças. |

## Quatro escolhas propostas

1. Nos cinco geradores, oferecer geração e validação individual e em lote de até 1.000 registros por vez, com máscara opcional, cópia, CSV e JSON. Identificar erros por linha e evitar repetições na geração.
2. Manter os dados só na memória do navegador, sem histórico ou envio. Avisar que números gerados para testes podem coincidir com cadastros reais. A conferência matemática não comprova existência, titularidade, situação ou autenticidade.
3. Leitor fiscal com colagem e separação visual dos campos, incluindo suporte ao CNPJ alfanumérico. Acesso manual aos portais oficiais sem encaminhar a chave.
4. Conversão de um OFX por vez, separando contas e moedas, sinalizando possíveis duplicatas sem excluir lançamentos. Usar centavos inteiros, proteger textos contra fórmulas em planilhas e informar falhas de leitura sem descartar dados silenciosamente.

## Implementação e validação pendentes

- Confirmar fontes e exemplos independentes para cada algoritmo antes de escrever os testes. Cobrir variações estaduais, zeros iniciais, dígitos alterados, acentuação, datas, arquivos incompletos e reconciliação dos totais com extratos sintéticos.
- Integrar o catálogo rosa, miniaturas, temas, seleção D/E/F via Pages Functions e `usaCatalogo`. Criar páginas, componentes, motores, conteúdo com FAQ, fontes e revisão. Conferir busca, relacionadas e sitemap.
- Atualizar os testes que presumem a categoria vazia em `home.spec.ts`, `qualidade.spec.ts` e `seo.spec.ts`. Incluir as oito páginas no Lighthouse. Validar em 375, 768 e 1280 px, testar downloads e ausência de tráfego com os dados digitados. Rodar `npm run verificar` e testes do painel e índices antes de eventual publicação autorizada.
