-- AlterTable
-- Soft delete for users whose Clerk account was deleted (user.deleted
-- webhook). Nullable: every existing user stays active.
ALTER TABLE "User" ADD COLUMN "deletedAt" TIMESTAMP(3);
