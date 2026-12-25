import 'dotenv/config';
import { createClerkClient } from '@clerk/backend';
import { pool, prisma } from './seed/client';
import { seedUsers } from './seed/user';
import { seedCategories } from './seed/category';
import { seedCourses } from './seed/course';
import { seedFlashcards } from './seed/flashcard';
import { seedMockTests } from './seed/mock_test';
import { seedQuizzes } from './seed/quiz';
import { seedBankAccounts } from './seed/bank_account';
import { seedSubscriptionPlans } from './seed/subscription_plan';
import { seedBlogCategories, seedBlogs } from './seed/blog';
import { seedDailyLessons } from './seed/daily_lesson';
import {
  seedFaqs,
  seedFestiveGreetings,
  seedHowItWorksVideos,
} from './seed/general';

async function main() {
  const secretKey = process.env.CLERK_SECRET_KEY;
  if (!secretKey) throw new Error('Missing CLERK_SECRET_KEY');
  const clerk = createClerkClient({ secretKey });

  const adminId = await seedUsers(prisma, clerk);
  const categoryIds = await seedCategories(prisma);
  await seedCourses(prisma, adminId, categoryIds);
  await seedFlashcards(prisma, categoryIds);
  await seedMockTests(prisma, categoryIds);
  await seedQuizzes(prisma, adminId);
  await seedBankAccounts(prisma);
  await seedSubscriptionPlans(prisma);
  const blogCategoryIds = await seedBlogCategories(prisma);
  await seedBlogs(prisma, adminId, blogCategoryIds);
  await seedDailyLessons(prisma);
  await seedHowItWorksVideos(prisma);
  await seedFestiveGreetings(prisma);
  await seedFaqs(prisma);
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
