-- AlterEnum
-- Nothing in this migration uses the new value, so a plain ADD VALUE is safe
-- even if Prisma applies it in the same transaction as later migrations.
ALTER TYPE "QuestionType" ADD VALUE 'FILL_IN_THE_BLANK';
