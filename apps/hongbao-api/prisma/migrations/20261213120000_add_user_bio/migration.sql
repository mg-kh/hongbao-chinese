-- AlterTable
-- Short profile bio the user edits on their settings page. Nullable: existing
-- users have none.
ALTER TABLE "User" ADD COLUMN "bio" TEXT;
