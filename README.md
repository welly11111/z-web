# Z-Web

Estrutura:

```
index.html                → catálogo público (lista os webapps)
dev.html                  → "Z-Web Dev" — só a tela de lançar, sem login
functions/api/webapps.js  → API (Cloudflare Pages Function) que lê/grava no D1
schema.sql                → cria a tabela no banco D1 (roda uma única vez)
```

Não tem login nem token: qualquer pessoa com o link do `dev.html` pode
preencher o formulário e lançar um webapp. O e-mail informado no formulário
fica guardado no banco (só pra você identificar o dono depois), mas nunca
aparece no catálogo público.

## ⚠️ Sobre o deploy: precisa ser via Wrangler

O upload pelo painel do Cloudflare (arrastar pasta/zip) **não roda a pasta
`functions/`** — é uma limitação da própria ferramenta de upload do
dashboard, não do código. Pra essa API funcionar, o deploy tem que ser feito
com o **Wrangler** (CLI do Cloudflare):

```
npm install -g wrangler
wrangler login
wrangler pages deploy .
```
(rode isso de dentro da pasta que tem `index.html`, `dev.html` e `functions/`)

## 1. Criar o banco D1

1. Painel do Cloudflare → **Workers & Pages → D1** (ou "Storage & Databases → D1").
2. **Create database** → dá um nome, ex: `z-web-db` → **Create**.

## 2. Criar a tabela

Duas formas, escolhe a mais fácil pra você:

**Opção A — pelo painel (sem terminal):**
1. Abre o banco `z-web-db` no painel.
2. Vai na aba **Console** (ou "Query").
3. Cola o conteúdo do arquivo `schema.sql` e executa.

**Opção B — pelo terminal (junto com o Wrangler):**
```
wrangler d1 execute z-web-db --file=schema.sql --remote
```

## 3. Vincular o banco ao projeto Pages

1. Painel → projeto `z-web` → **Settings → Bindings**.
2. **Add → D1 database**.
3. Variable name: `DB` (exatamente assim — é o que o código espera em `env.DB`).
4. D1 database: seleciona `z-web-db`.
5. Salva e refaz o deploy (`wrangler pages deploy .`) pra ativar o binding.

## 4. Editar ou remover uma ficha manualmente

Cada webapp lançado vira uma linha na tabela `webapps`. Pra editar/apagar:

1. Painel → banco `z-web-db` → **Console**.
2. Roda um `SELECT * FROM webapps;` pra ver tudo, incluindo o e-mail de quem
   lançou.
3. Pra apagar um: `DELETE FROM webapps WHERE id = 'O_ID_AQUI';`
4. Pra editar: `UPDATE webapps SET nome = 'Novo nome' WHERE id = 'O_ID_AQUI';`

## Observações

- IDs são únicos: o backend recusa lançar um webapp com um ID que já existe.
- Como não há login, qualquer pessoa com o link do `dev.html` pode lançar —
  se quiser restringir o acesso, dá pra não divulgar a URL publicamente ou
  colocar `dev.html` atrás de algum controle de acesso próprio do Cloudflare
  (ex: Cloudflare Access), fora do escopo deste app.
