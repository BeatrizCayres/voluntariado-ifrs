# Voluntariado IFRS

Sistema monolítico para gerenciamento de ações de voluntariado (campanhas de doação, arrecadação de alimentos, mutirões ambientais) e de voluntários, dividido em duas pastas:

- `backend/`: API em **Node.js/Express** com **MySQL**, ORM **Prisma**, autenticação **JWT**, logs estruturados com **Winston**, documentação **Swagger (OpenAPI)** em `/api-docs` e documentação interna com **JSDoc** (porta `3000`);
- `frontend/`: interface em **React** com **Vite** e **React Router** (porta `5173`), que consome a API em `http://localhost:3000`.

## 1. Preparação do Ambiente e Banco de Dados

### 1.1 Variáveis de ambiente

Crie ou ajuste o arquivo `backend/.env` a partir de `backend/.env.example`:

```env
DATABASE_URL="mysql://usuario:senha@localhost:3306/voluntariado_ifrs"
DB_HOST=localhost
DB_USER=usuario
DB_PASSWORD=senha
DB_DATABASE=voluntariado_ifrs

PORT=3000
JWT_SECRET=sua_chave_secreta
LOG_LEVEL=info
```

### 1.2 Instalação, Migrations e Seeds (Prisma)

Terminal 1 (back-end):

```bash
cd backend
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
```

> Alternativamente, o script `backend/database.sql` também contém a estrutura SQL e dados fictícios iniciais para referência no MySQL.

Terminal 2 (front-end):

```bash
cd frontend
npm install
npm run dev
```

## 2. Usuários iniciais

Usuário comum:

- e-mail: `usuario@ifrs.edu.br`
- senha: `123456`

Administrador:

- e-mail: `admin@ifrs.edu.br`
- senha: `123456`

## 3. Arquitetura e Organização

O back-end segue arquitetura em camadas com princípios de Clean Code e SOLID:

`Routes -> Middlewares -> Controllers -> Services -> Models -> Prisma -> MySQL`

Principais grupos de rotas:

- `/auth`: autenticação (`POST /auth/login`);
- `/events`: consulta pública (`GET /events`, `GET /events/:id`), gestão administrativa com `authorizeRole('admin')` (`POST`, `PUT`, `DELETE`) e inscrições autenticadas (`GET /events/:id/volunteers`, `POST /events/:id/volunteers`);
- `/volunteers`: CRUD completo de voluntários (exige autenticação JWT);
- `/dashboard`: painel autenticado (`GET /dashboard`) e área administrativa (`GET /dashboard/admin`);
- `/api-docs`: documentação interativa da API via Swagger (OpenAPI).

## 4. Documentação, Padrão de Código e Logs

- **JSDoc**: documentação das camadas Model, Service, Controller e Middlewares. Para gerar os arquivos HTML em `backend/docs/jsdoc`:
  ```bash
  cd backend && npm run docs:jsdoc
  ```
- **ESLint e Prettier**: configurados em `backend/` e `frontend/` com os scripts `npm run lint`, `npm run lint:fix`, `npm run format` e `npm run format:check`.
- **Logs estruturados (Winston)**: grava logs em formato JSON no console e nos arquivos `backend/logs/combined.log` e `backend/logs/error.log` (desativado automaticamente quando `NODE_ENV=test`).

## 5. Testes

### 5.1 Testes automatizados (Jest + Supertest)

No diretório `backend/`:

```bash
# Executa todos os testes unitários e de integração
npm test

# Apenas testes unitários (Services e Middlewares)
npm run test:unit

# Apenas testes de integração (Rotas HTTP com Supertest)
npm run test:integration
```

### 5.2 Teste Ponta a Ponta (E2E) com Selenium

O teste E2E (`backend/src/tests/e2e/login.e2e.test.js`) valida o fluxo de Login no front-end (cenários de credenciais inválidas e login com sucesso). Com o back-end (`:3000`) e o front-end (`:5173`) em execução e o navegador/driver instalado (Chrome/ChromeDriver ou Firefox/GeckoDriver):

```bash
cd backend
npm run test:e2e
# Para usar Firefox:
SELENIUM_BROWSER=firefox npm run test:e2e
```

### 5.3 Requisições manuais (REST Client)

O arquivo `backend/src/tests/tests.rest` contém exemplos prontos de requisições para a extensão REST Client. Depois do login, copie os tokens para as variáveis `tokenUser` e `tokenAdmin` no início do arquivo.
