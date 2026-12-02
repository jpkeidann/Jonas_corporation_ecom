# JonasCorp — E-commerce

Projeto dividido em `backend/` (API Express + Sequelize + MySQL) e `frontend/` (HTML, CSS e JavaScript).

## Requisitos
- Node.js 18 ou superior
- MySQL 8 (ou compatível)

## Backend
```bash
cd backend
npm install
```

Crie `backend/.env` a partir das variáveis abaixo:
```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=db_jonascorp
DB_USER=root
DB_PASS=
JWT_SECRET=troque-por-uma-chave-longa-e-aleatoria
JWT_EXPIRES_IN=2h
ADMIN_EMAIL=admin@jonascorp.com
ADMIN_PASSWORD=Admin@123
```

Crie o banco MySQL `db_jonascorp`, depois execute:
```bash
npm run sync
npm run seed
npm start
```
A API inicia em `http://localhost:3000`.

**Atenção:** `npm run sync` agora usa `alter: true` para atualizar a estrutura sem apagar os dados. Faça backup antes de alterações estruturais em produção.

## Frontend
Abra `frontend/html/index.html` por um servidor estático local (recomendado: extensão Live Server do VS Code). A API padrão é `http://localhost:3000`, definida em `frontend/js/config.js`. Para hospedar em outro endereço, ajuste `API_URL` nesse arquivo ou use `frontend/gerar-config.js` no processo de deploy.

## Testes
O arquivo `backend/rest_client.http` contém exemplos de chamadas para a extensão REST Client do VS Code.
