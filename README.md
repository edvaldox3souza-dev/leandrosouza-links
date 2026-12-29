# Página de links do Leandro Souza

Página pessoal de links (tipo Linktree), bonita e gerenciável por painel admin,
100% gratuita: **Cloudflare Pages** (hospedagem) + **Sveltia CMS** (painel) +
**GitHub** (onde ficam os dados). Domínio planejado: **leandrosouza.eu.org**
(gratuito, aguardando aprovação do EU.org).

> Estado em 29/12/2026: projeto construído e testado localmente, **ainda não
> publicado**. Falta criar o repositório no GitHub, publicar no Cloudflare
> Pages, configurar o login do painel e colar os links reais.

## Como você gerencia (dia a dia)

1. Abra `https://leandrosouza.eu.org/admin/` (ou o endereço `*.pages.dev/admin/`
   enquanto o domínio não aprova) e faça login.
2. Abra **Página de links → Perfil, links e rodapé**.
3. Edite nome, bio, foto, tema e a lista de links:
   - **Adicionar link:** botão de adicionar item na lista, preencha título,
     endereço `https://...`, ícone e ligue **“Link ativo”**.
   - **Reordenar:** arraste o link para cima/baixo.
   - **Pausar um link:** desligue “Link ativo” (ele some ou fica “em breve”).
   - **Link de afiliado:** marque “É link de afiliado (#publi)”.
4. Clique em **Salvar/Publicar**. Em cerca de **1 minuto** a página atualiza
   sozinha (é o tempo de republicação do Cloudflare Pages).

Você nunca precisa mexer em código. Os dados ficam em `data/content.json`.

## Estrutura do projeto

```
index.html          página pública
assets/estilo.css   visual + 4 temas preset
assets/app.js       lê data/content.json e monta os botões (com escape e só https)
assets/uploads/     fotos enviadas pelo painel
data/content.json   TODOS os dados editáveis (perfil, links, rodapé)
admin/index.html    painel Sveltia CMS (versão fixa 5.27.1)
admin/config.yml    campos do painel em português
_headers            cabeçalhos de segurança (Cloudflare Pages)
robots.txt          SEO básico (admin fora dos buscadores)
sitemap.xml         SEO básico
tests/              testes de segurança/dados (node tests/teste-seguranca.js)
```

## Publicar grátis (uma única vez)

1. **GitHub:** crie um repositório (ex.: `leandrosouza-links`) e envie esta
   pasta para ele (branch `main`).
2. Em `admin/config.yml`, troque `repo: TROCAR-USUARIO/TROCAR-REPOSITORIO`
   pelo seu usuário/repositório real e envie a alteração.
3. **Cloudflare Pages:** em dash.cloudflare.com → Workers & Pages → Create →
   Pages → Connect to Git → escolha o repositório.
   - Build command: **(vazio)** · Build output directory: **/** (raiz)
   - Publique. Você ganha um endereço `*.pages.dev` com HTTPS grátis.
4. Abra `https://SEU-PROJETO.pages.dev/` e confira a página; depois
   `https://SEU-PROJETO.pages.dev/admin/` para o painel.

Nenhum cartão é necessário no plano gratuito do Pages para este uso.

## Login do painel — escolha 1 das 3 formas

1. **Token pessoal do GitHub (mais simples para começar):** no GitHub, crie um
   token *fine-grained* com acesso **só a este repositório** (permissão
   Contents: leitura e escrita). Na tela do painel, use
   “Sign in with Access Token” e cole o token. Guarde o token no cofre de
   senhas; nunca coloque token em arquivo do projeto.
2. **OAuth via Worker (login com botão do GitHub):** publique o worker oficial
   de autenticação do Sveltia CMS na sua conta Cloudflare (grátis) e
   descomente `base_url` em `admin/config.yml` com o endereço do worker.
   Documentação: https://sveltiacms.app/docs/backends/github
3. **Usuário e senha (Sveltia Additions):** serviço gratuito e open source que
   roda no seu Cloudflare Workers e permite login com usuário/senha, sem conta
   GitHub para quem edita. Documentação: https://sveltiacms.app/docs/additions

Recomendação: comece pela forma 1; migre para a 2 ou 3 quando quiser login
mais confortável no celular.

## Ligar o domínio leandrosouza.eu.org

Quando o EU.org aprovar o domínio (aprovação manual, pode levar dias):

1. No Cloudflare, adicione o site `leandrosouza.eu.org` (plano Free) — ele
   mostra 2 nameservers (ex.: `nome.ns.cloudflare.com`).
2. No painel do EU.org, informe esses nameservers no domínio.
3. Aguarde a propagação (minutos a algumas horas).
4. No Cloudflare Pages → seu projeto → Custom domains → adicione
   `leandrosouza.eu.org`. O HTTPS é emitido automaticamente e grátis.

Enquanto isso, a página funciona normalmente no endereço `*.pages.dev`.

## Trocar/ativar os links reais

WhatsApp, Shopee, Amazon e Mercado Livre já estão cadastrados como
**“em breve”** (inativos, sem endereço falso). Quando tiver cada link real:
painel → link → cole o endereço `https://...` → ligue **“Link ativo”** →
Salvar. Pronto.

## Backup e exportação

- Todo o conteúdo está em `data/content.json` e as fotos em `assets/uploads/`,
  versionados no GitHub: cada salvamento no painel vira um commit, então dá
  para voltar a qualquer versão anterior pelo histórico do repositório.
- Backup manual: baixe o repositório como ZIP no GitHub (Code → Download ZIP).

## Limites honestos

- Edição no painel leva **~1 minuto** para aparecer na página (republicação).
- “Grátis permanente” é o plano gratuito atual de Cloudflare/GitHub/EU.org;
  nenhum provedor garante para sempre. A defesa é a portabilidade: os dados
  são um JSON simples e a página é HTML/CSS/JS puro, migram para qualquer
  hospedagem estática em minutos.
- O domínio eu.org é uma concessão gratuita revogável (não é propriedade como
  um `.com.br` pago). Não use como único endereço de nada crítico.
- Contagem de cliques/analytics não está incluída nesta versão.

## Segurança embutida

- Texto do painel entra na página via `textContent` (sem HTML executável).
- Só endereços `https://` viram link clicável (`javascript:`, `data:`, `http:`
  são bloqueados); link inativo/pendente nunca aponta para endereço falso.
- Painel com `noindex`, cabeçalhos de segurança em `_headers`, versão do
  Sveltia CMS **fixada** (5.27.1) para não atualizar sozinha sem teste.

## Licenças

Ver `LICENSES.md`. Resumo: Sveltia CMS é MIT; o visual foi inspirado no
conceito do LittleLink (MIT), com código e ícones próprios deste projeto.
