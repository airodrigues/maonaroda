# Como colocar o Mão na Roda no ar

Guia para o dono do site. Cada parte é feita uma vez só, na ordem abaixo. Leva mais ou menos uma hora no total.

Você vai precisar de:

- uma conta no **GitHub** (github.com), onde o código fica guardado;
- uma conta na **Cloudflare** (cloudflare.com), que publica o site de graça;
- acesso ao painel onde o domínio **maonaroda.com.br** foi registrado (Registro.br).

---

## Parte 1 — Guardar o código no GitHub

1. Entre no GitHub e clique em **New repository** (botão verde, ou o "+" no canto de cima).
2. Em **Repository name**, escreva `maonaroda`. Marque **Private** se não quiser o código visível para todos.
3. **Não** marque nenhuma opção de "Add a README" ou ".gitignore". Clique em **Create repository**.
4. O GitHub mostra um endereço parecido com `https://github.com/SEU-USUARIO/maonaroda.git`. Copie.
5. No computador, abra o terminal na pasta do projeto e rode, um por vez (troque o endereço pelo que você copiou):

   ```
   git checkout main
   git merge ciclo-1-fundacao-clt
   git remote add origin https://github.com/SEU-USUARIO/maonaroda.git
   git push -u origin main
   ```

6. Atualize a página do repositório no GitHub: os arquivos do projeto devem aparecer.

## Parte 2 — Publicar pela Cloudflare

1. Entre no painel da Cloudflare e vá em **Workers & Pages** (menu da esquerda).
2. Clique em **Create** → aba **Pages** → **Connect to Git**.
3. Autorize a Cloudflare a ler o seu GitHub e escolha o repositório `maonaroda`. Clique em **Begin setup**.
4. Preencha assim:
   - **Production branch:** `main`
   - **Framework preset:** `Astro`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
5. Abra **Environment variables (advanced)** e adicione uma variável: nome `NODE_VERSION`, valor `22`.
6. Clique em **Save and Deploy**. Em alguns minutos aparece um endereço provisório terminado em `.pages.dev`. Abra e confira se o site está lá.

Daqui para a frente, todo `git push` para o `main` publica o site sozinho.

## Parte 3 — Apontar o domínio maonaroda.com.br

1. No projeto dentro de **Workers & Pages**, abra a aba **Custom domains** → **Set up a custom domain**.
2. Digite `maonaroda.com.br` e siga as instruções.
   - A forma mais simples é a Cloudflare cuidar do DNS do domínio. Ela mostra dois **nameservers** (algo como `xxx.ns.cloudflare.com`).
   - No **Registro.br**, entre no domínio → **DNS** → **Alterar servidores DNS** e troque pelos dois nameservers da Cloudflare.
3. A troca pode levar algumas horas. Quando terminar, a Cloudflare mostra o domínio como **Active** e o site abre em `https://maonaroda.com.br` (o cadeado do HTTPS é automático).
4. Repita o passo 1 com `www.maonaroda.com.br`, para quem digitar com "www" também chegar.

## Parte 4 — Ligar a medição de acessos (opcional, sem cookies)

1. No painel da Cloudflare, vá em **Analytics & Logs** → **Web Analytics** → **Add a site**.
2. Informe `maonaroda.com.br`. A Cloudflare mostra um trecho de código com um **token** (uma sequência de letras e números entre aspas, depois de `"token":`). Copie só o token.
3. No projeto, abra o arquivo `src/config.ts` e acrescente uma linha com o token dentro de `SITE`:

   ```ts
   export const SITE: ConfigSite = {
     nome: 'Mão na Roda',
     url: 'https://maonaroda.com.br',
     anuncios: false,
     anoVigente: 2026,
     analyticsToken: 'COLE-O-TOKEN-AQUI',
   };
   ```

4. Salve, rode `npm run verificar` e, se tudo passar, envie com `git commit -am "chore: liga o Web Analytics"` e `git push`.

Sem o token, o site não carrega nenhum script de medição.

## Parte 5 — Avisar o Google

1. Entre no **Google Search Console** (search.google.com/search-console) com a sua conta Google.
2. Clique em **Adicionar propriedade** → **Domínio** e digite `maonaroda.com.br`.
3. O Google pede para criar um registro **TXT** no DNS. No painel da Cloudflare, abra o domínio → **DNS** → **Add record**, escolha o tipo **TXT**, nome `@`, e cole o valor que o Google mostrou. Salve e volte ao Google para clicar em **Verificar**.
4. No menu da esquerda, vá em **Sitemaps**, digite `sitemap-index.xml` e clique em **Enviar**.

O Google leva alguns dias para começar a mostrar as páginas.

## Quando a lei mudar (todo começo de ano)

Os valores de INSS, Imposto de Renda e salário mínimo mudam quase todo ano. Para atualizar:

1. Copie `src/data/legal/2026.ts` para `src/data/legal/2027.ts` e troque `ano: 2026` por `ano: 2027`.
2. Confira cada valor na fonte oficial (os endereços estão no próprio arquivo) e atualize os números, as fontes e a data de conferência. **Nunca** coloque um valor de memória.
3. Registre a nova tabela em `src/data/legal/index.ts` (linha `2027: TABELA_2027`).
4. Crie `docs/regras-legais-2027.md` com as tabelas, as fontes e casos conferidos à mão, como no de 2026, e acrescente esses casos aos testes.
5. Mude `anoVigente` para `2027` em `src/config.ts` e revise os textos de "Como calculamos" em `src/content/ferramentas/`.
6. Rode `npm run verificar`. Só publique (`git push`) quando tudo passar.

## Pendência

- A página **Sobre** (`src/pages/sobre.astro`, seção "Quem mantém") está com um texto provisório: "O Mão na Roda é um projeto independente." Troque pelo texto que você quiser sobre quem mantém o site.
