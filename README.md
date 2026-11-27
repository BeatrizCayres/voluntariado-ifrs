# Voluntariado IFRS

Sistema para gerenciamento de ações de voluntariado (campanhas de doação, arrecadação de alimentos, mutirões ambientais) e de voluntários, dividido em duas pastas:

- `backend/`: API em **Node.js/Express** com **MySQL** e autenticação JWT (porta 3000, documentação Swagger em `/api-docs`);
- `frontend/`: interface em **React** (Vite, porta 5173), que consome a API em `http://localhost:3000`.

## 1. Preparação

Execute o arquivo `backend/database.sql` no MySQL.

Crie ou ajuste o arquivo `backend/.env` de acordo com suas configurações:

```env
DB_HOST=
DB_USER=
DB_PASSWORD=
DB_DATABASE=

PORT=3000
JWT_SECRET=sua_chave_secreta
```

Instale as dependências e suba cada parte em um terminal.

Terminal 1 (back-end):

```bash
cd backend && npm install && npm run dev
```

Terminal 2 (front-end):

```bash
cd frontend && npm install && npm run dev
```

## 2. Usuários iniciais

Usuário comum:

- e-mail: `usuario@ifrs.edu.br`
- senha: `123456`

Administrador:

- e-mail: `admin@ifrs.edu.br`
- senha: `admin123`

## 3. Organização

O fluxo principal é:

`Routes -> Controllers -> Services -> Models -> MySQL`

As rotas estão divididas como no Capítulo 5:

- `/auth`: cadastro e login;
- `/public`: consultas que não exigem JWT;
- `/protected`: funcionalidades que exigem autenticação.

As operações POST, PUT e DELETE de eventos também utilizam
`authorizeRole('admin')`.

## 4. Testes

Use o arquivo:

`backend/src/tests/tests.rest`

Depois do login, copie os tokens para as variáveis `tokenUser` e `tokenAdmin`
no início do arquivo.
