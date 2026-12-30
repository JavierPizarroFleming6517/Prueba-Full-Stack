import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  // Limpia para que el seed se pueda correr varias veces.
  await prisma.post.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const [tech, viajes, cocina] = await Promise.all([
    prisma.category.create({ data: { name: 'Tecnología' } }),
    prisma.category.create({ data: { name: 'Viajes' } }),
    prisma.category.create({ data: { name: 'Cocina' } }),
  ]);

  await prisma.user.create({
    data: {
      name: 'Ana García',
      email: 'ana@example.com',
      posts: {
        create: [
          { title: 'Introducción a NestJS', content: 'Módulos, controladores y servicios.', published: true, categoryId: tech.id },
          { title: 'Prisma vs TypeORM', content: 'Comparando dos ORMs populares.', published: true, categoryId: tech.id },
          { title: 'Borrador: React Hooks', content: 'useState, useEffect y más.', categoryId: tech.id },
        ],
      },
    },
  });

  await prisma.user.create({
    data: {
      name: 'Luis Pérez',
      email: 'luis@example.com',
      posts: {
        create: [
          { title: 'Una semana en Cusco', content: 'Itinerario y consejos.', published: true, categoryId: viajes.id },
          { title: 'Receta de ceviche', content: 'Pescado fresco, limón y ají.', published: true, categoryId: cocina.id },
        ],
      },
    },
  });

  await prisma.user.create({
    data: {
      name: 'María López',
      email: 'maria@example.com',
      posts: {
        create: [
          { title: 'Pan casero sin amasado', published: false, categoryId: cocina.id },
          { title: 'Notas sueltas', content: 'Post sin categoría.', published: true },
        ],
      },
    },
  });

  await prisma.user.create({
    data: { name: 'Carlos Ruiz', email: 'carlos@example.com' }, // usuario sin posts
  });

  console.log(
    `Seed OK: ${await prisma.user.count()} usuarios, ${await prisma.category.count()} categorías, ${await prisma.post.count()} posts`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
