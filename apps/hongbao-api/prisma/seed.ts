import 'dotenv/config';
import { createClerkClient } from '@clerk/backend';
import { pool, prisma } from './seed/client';
import { seedAdminUser } from './seed/user';
import { seedCourses } from './seed/course';

async function main() {
  const secretKey = process.env.CLERK_SECRET_KEY;
  if (!secretKey) throw new Error('Missing CLERK_SECRET_KEY');
  const clerk = createClerkClient({ secretKey });

  const userId = await seedAdminUser(prisma, clerk);
  await seedCourses(prisma, userId);
}

main()
  .then(async () => {
    await prisma.$disconnect();
    await pool.end();
    console.log('Seeding successful....');
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    await pool.end();
    process.exit(1);
  });
