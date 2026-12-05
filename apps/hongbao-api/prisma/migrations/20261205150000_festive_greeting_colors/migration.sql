-- AlterTable
ALTER TABLE "FestiveGreeting" DROP COLUMN "theme",
ADD COLUMN     "colorFrom" TEXT NOT NULL DEFAULT '#8c1515',
ADD COLUMN     "colorTo" TEXT NOT NULL DEFAULT '#d91e26';

-- DropEnum
DROP TYPE "FestiveTheme";
