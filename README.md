# Watchd

Aplicação para registrar, avaliar e organizar filmes e séries assistidos — inspirada no Letterboxd.
O usuário cria uma conta, monta sua **watchlist**, escreve **reviews** com nota, define **séries favoritas**
e organiza **listas temáticas** com os títulos que quiser, tudo exposto em um perfil público.

Este repositório contém:

| Pasta | Descrição |
| --- | --- |
| [`watchdAPI/`](watchdAPI/) | Back-end: API REST em Express + PostgreSQL com Prisma |
| [`front/`](front/) | Front-end (complemento) |

---

## Entidades

O banco tem 6 entidades. Todas as entidades de conteúdo pertencem a um `User` e são apagadas em
cascata (`onDelete: Cascade`) quando a conta é excluída.

```
User 1──N List 1──N ListItem
 │
 ├──N Review
 ├──N WatchListItem
 └──N FavoriteSeries
```

### `User`
Conta do usuário e dados de perfil.

| Campo | Tipo | Observação |
| --- | --- | --- |
| `id` | String (uuid) | PK |
| `name` | String | |
| `email` | String | único |
| `username` | String? | único, gerado automaticamente no cadastro a partir do nome |
| `usernameChangedAt` | DateTime? | controla o cooldown de 30 dias para troca de username |
| `password` | String | hash bcrypt (nunca retornado pela API) |
| `displayName`, `location`, `website`, `bio` | String? | campos de perfil |
| `createdAt` / `updatedAt` | DateTime | |

### `List`
Lista temática criada pelo usuário (ex.: "Melhores de 2026").

| Campo | Tipo | Observação |
| --- | --- | --- |
| `id` | String (uuid) | PK |
| `userId` | String | FK → `User` |
| `title` | String | |
| `category` | String? | |
| `createdAt` / `updatedAt` | DateTime | |

### `ListItem`
Título dentro de uma lista. **É a entidade que estabelece a relação em segundo nível** (`User → List → ListItem`).

| Campo | Tipo | Observação |
| --- | --- | --- |
| `id` | String (uuid) | PK |
| `listId` | String | FK → `List` |
| `movieId` | String | id do título na API externa |
| `title`, `posterUrl?`, `releaseYear?`, `type` | String | dados do título |
| `position` | Int | ordem dentro da lista |
| — | | `@@unique([listId, movieId])` impede item duplicado na mesma lista |

### `Review`
Avaliação de um título feita pelo usuário.

| Campo | Tipo | Observação |
| --- | --- | --- |
| `id` | String (uuid) | PK |
| `userId` | String | FK → `User` |
| `movieId` | String | |
| `title`, `posterUrl?`, `releaseYear?`, `type` | String | |
| `rating` | Float | de 0.5 a 5, em passos de 0.5 |
| `text` | String | |
| — | | `@@unique([userId, movieId])` — 1 review por usuário por título |

### `WatchListItem`
Títulos que o usuário quer assistir.

| Campo | Tipo | Observação |
| --- | --- | --- |
| `id` | String (uuid) | PK |
| `userId` | String | FK → `User` |
| `movieId`, `title`, `posterUrl?`, `releaseYear?`, `type` | | |

### `FavoriteSeries`
Até 4 títulos favoritos, exibidos em destaque no perfil e reordenáveis.

| Campo | Tipo | Observação |
| --- | --- | --- |
| `id` | String (uuid) | PK |
| `userId` | String | FK → `User` |
| `movieId`, `title`, `posterUrl?`, `releaseYear?`, `type` | | |
| `position` | Int | ordem de exibição |
| — | | `@@unique([userId, movieId])`; limite de 4 por usuário |

---

## Endpoints principais

Base URL local: `http://localhost:3000`

Rotas marcadas como **privada** exigem o header `Authorization: Bearer <token>`.

### Health

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/` | Confirma que a API está no ar |
| `GET` | `/health` | Status da API com timestamp |

### Autenticação e conta — `/auth`

| Método | Rota | Descrição |
| --- | --- | --- |
| `POST` | `/auth/register` | Cria conta. Body: `{ name, email, password }`. Senha salva com bcrypt e username gerado automaticamente |
| `POST` | `/auth/login` | Autentica. Body: `{ email, password }`. Retorna JWT válido por 7 dias |
| `GET` | `/auth/me` **(privada)** | Dados do usuário autenticado |
| `PUT` | `/auth/me` **(privada)** | Atualiza perfil: `{ displayName, location, website, bio, username }` |
| `DELETE` | `/auth/me` **(privada)** | Exclui a conta (exige `{ password }`); apaga listas, reviews, watchlist e favoritos em cascata |

### Listas — `/lists`

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/lists/all` | Todas as listas públicas, com criador e prévia de pôsteres |
| `GET` | `/lists/public/:id` | Detalhe público de uma lista |
| `GET` | `/lists` **(privada)** | Listas do usuário autenticado |
| `POST` | `/lists` **(privada)** | Cria lista. Body: `{ title, category? }` |
| `GET` | `/lists/:id` **(privada)** | Detalhe da própria lista, com itens ordenados |
| `DELETE` | `/lists/:id` **(privada)** | Remove a lista e seus itens |
| `POST` | `/lists/:id/items` **(privada)** | Adiciona título. Body: `{ movieId, title, type, posterUrl?, releaseYear? }` |
| `DELETE` | `/lists/:id/items/:itemId` **(privada)** | Remove título da lista |

### Reviews — `/reviews`

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/reviews/mine` **(privada)** | Reviews do usuário autenticado |
| `GET` | `/reviews/:movieId` | Reviews de um título. Com token, marca `isMine` em cada uma |
| `POST` | `/reviews` **(privada)** | Cria **ou atualiza** a review do usuário para o título (upsert). Body: `{ movieId, title, type, rating, text?, posterUrl?, releaseYear? }` |
| `DELETE` | `/reviews/:id` **(privada)** | Remove a review |

### Watchlist — `/watchlist`

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/watchlist` **(privada)** | Watchlist do usuário |
| `POST` | `/watchlist` **(privada)** | Adiciona título. Body: `{ movieId, title, type, posterUrl?, releaseYear? }` |
| `DELETE` | `/watchlist/:id` **(privada)** | Remove título |

### Favoritos — `/favorites`

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/favorites` **(privada)** | Favoritos ordenados por posição |
| `POST` | `/favorites` **(privada)** | Adiciona favorito (máximo 4) |
| `PUT` | `/favorites/reorder` **(privada)** | Reordena. Body: `{ ids: [...] }`, aplicado em transação |
| `DELETE` | `/favorites/:id` **(privada)** | Remove favorito |

### Perfil público — `/users`

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/users/:username` | Perfil público com favoritos, listas, atividade recente e estatísticas |

---

## Variáveis de ambiente

Ficam em `watchdAPI/.env`. Use [`watchdAPI/.env.example`](watchdAPI/.env.example) como modelo.

| Variável | Obrigatória | Descrição | Exemplo |
| --- | --- | --- | --- |
| `DATABASE_URL` | sim | String de conexão do PostgreSQL | `postgresql://watchd:watchd@localhost:5432/watchd?schema=public` |
| `JWT_SECRET` | sim | Segredo usado para assinar os tokens JWT | `troque-este-valor-em-desenvolvimento` |
| `PORT` | não | Porta da API (padrão `3000`) | `3000` |
| `CORS_ORIGIN` | não | Origem liberada no CORS (padrão `http://localhost:5173`) | `http://localhost:5173` |

> O arquivo `.env` está no `.gitignore` e **não** é versionado. Em produção, use um `JWT_SECRET` longo e aleatório.

---

## Como rodar localmente

### 1. Clonar e instalar

```bash
git clone https://github.com/CaioRenatoDot/Watchd.git
cd Watchd/watchdAPI
npm install
```

### 2. Configurar as variáveis de ambiente

```bash
cp .env.example .env
```

Os valores padrão já batem com o Postgres do Docker Compose, não precisa editar nada para rodar local.

### 3. Subir o PostgreSQL

```bash
docker compose up -d
```

Sobe um Postgres 16 em `localhost:5432` (usuário `watchd`, senha `watchd`, banco `watchd`), com os dados
guardados em um volume nomeado. Para conferir se está pronto:

```bash
docker compose ps
```

### 4. Criar as tabelas

```bash
npx prisma migrate dev
```

Aplica as migrations e gera o Prisma Client.

### 5. Iniciar a API

```bash
npm run dev
```

Use `npm start` para rodar sem o nodemon.


## Estrutura do back-end

```
watchdAPI/
├── docker-compose.yml         # Postgres local
├── prisma/
│   ├── schema.prisma          # modelos e relações
│   └── migrations/            # histórico de migrations
├── prisma.config.ts           # aponta a DATABASE_URL para o Prisma CLI
├── server.js                  # carrega o .env e sobe o servidor
└── src/
    ├── app.js                 # instancia o Express, CORS e registra as rotas
    ├── config/
    │   └── prisma.js          # instância única do Prisma Client
    ├── middlewares/
    │   ├── auth.middleware.js         # exige JWT válido
    │   └── optionalAuth.middleware.js # lê o JWT se houver, sem bloquear
    ├── routes/                # define as rotas e aplica os middlewares
    └── controllers/           # regras de negócio e acesso ao banco
```

A organização segue **rotas → middlewares → controllers**: cada arquivo em `routes/` apenas mapeia os
caminhos HTTP e decide o que é público ou protegido, enquanto os `controllers/` concentram a validação
de entrada e as consultas via Prisma.
