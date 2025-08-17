# Pizza App - Semana 10 (Bases de Datos Relacionales)

Aplicación web mínima para cumplir la evaluación sumativa (10%) integrando **BD relacional** y **UI**.

## Stack
- **Frontend**: React + Vite
- **Backend**: Node.js + Express
- **ORM**: Prisma
- **BD (local)**: SQLite (archivo `dev.db`)
- **BD (producción)**: PostgreSQL (Render/Railway/Neon)

## Estructura
```
pizza_app_s10/
  server/
    src/index.js
    prisma/schema.prisma
    prisma/seed.js
    package.json
    .env.example
    tests/api.test.js
  client/
    index.html
    src/main.jsx
    src/App.jsx
    package.json
  docs/
    smoreno_s10_tarea.rtf
```
## Pasos (local)
1. **Servidor**
```bash
cd server
cp .env.example .env
npm i
npm run prisma:generate
npm run prisma:push
npm run seed
npm run dev
# API en: http://localhost:4000
```
2. **Cliente**
```bash
cd ../client
npm i
npm run dev
# Front en: http://localhost:5173 (VITE_API_URL apunta a http://localhost:4000/api)
```
> Para que el front llame al backend, crea `.env` en `client/` con:
```
VITE_API_URL=http://localhost:4000/api
```

## Despliegue (sugerido)
- **Backend** en Render/Railway/Heroku con Postgres gestionado.  
- Cambia `datasource db` en `prisma/schema.prisma` a:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```
- Ejecuta:
```bash
npm run prisma:generate
npm run prisma:push
npm run seed
```
- **Frontend** en Vercel/Netlify. Configura `VITE_API_URL` con la URL pública del backend.

## Endpoints
- `GET /api/health`
- `GET /api/categories`
- `GET /api/pizzas`
- `POST /api/pizzas`
- `PUT /api/pizzas/:id`
- `DELETE /api/pizzas/:id`
- `POST /api/orders`
- `GET /api/orders/:id`

## Pruebas
```bash
cd server
npm test
```

## Notas de seguridad
- Validaciones básicas en payloads.
- Transacción para creación de pedidos.
- Para producción: habilitar CORS restrictivo, rate limiting y autenticación.
