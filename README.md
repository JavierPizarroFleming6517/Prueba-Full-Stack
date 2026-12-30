# Prueba Full Stack

Base para practicar: **React (Vite + TS)** → **NestJS** → **Prisma 7** → **PostgreSQL 17 (Docker)**.

```
docker-compose.yml   Postgres local
backend/             NestJS + Prisma (puerto 3000)
  prisma/schema.prisma   modelos
  prisma/seed.ts         datos de prueba
  src/prisma/            PrismaModule / PrismaService (global, inyectable)
frontend/            React + Vite (puerto 5173)
```

## Arrancar

```bash
# 1. Base de datos (Docker Desktop debe estar abierto)
docker compose up -d

# 2. Backend
cd backend
npm install          # también ejecuta prisma generate
npm run db:migrate   # aplica migraciones
npm run db:seed      # carga datos de prueba
npm run start:dev

# 3. Frontend (otra terminal)
cd frontend
npm install
npm run dev
```

## Base de datos

- URL: `postgresql://postgres:postgres@localhost:5432/prueba_fullstack`
- Modelos: `User` 1—N `Post` N—1 `Category` (opcional)
- Datos del seed: 4 usuarios (uno sin posts), 3 categorías, 7 posts (publicados y borradores, uno sin categoría)

Scripts útiles en `backend/`:

| Script | Qué hace |
|---|---|
| `npm run db:migrate` | Crea/aplica migración tras cambiar `schema.prisma` |
| `npx prisma generate` | Regenera el cliente (hazlo tras cambiar el schema) |
| `npm run db:seed` | Vuelve a cargar los datos de prueba |
| `npm run db:reset` | Borra todo, re-migra y re-siembra |
| `npm run db:studio` | Abre Prisma Studio para ver los datos |

## Usar Prisma en un servicio de Nest

`PrismaModule` es global, así que basta con inyectar `PrismaService`:

```ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.user.findMany({ include: { posts: true } });
  }
}
```

Desde el front: `fetch(`${import.meta.env.VITE_API_URL}/users`)`. CORS ya está habilitado para `http://localhost:5173`.
