-- CreateEnum
CREATE TYPE "FestiveTheme" AS ENUM ('CHINESE_NEW_YEAR', 'LANTERN_FESTIVAL', 'DRAGON_BOAT', 'QIXI', 'MID_AUTUMN', 'WINTER_SOLSTICE', 'GENERAL');

-- CreateTable
CREATE TABLE "FestiveGreeting" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "theme" "FestiveTheme" NOT NULL DEFAULT 'GENERAL',
    "greeting" TEXT NOT NULL,
    "pinyin" TEXT,
    "message" TEXT,
    "imageUrl" TEXT,
    "startDate" DATE NOT NULL,
    "endDate" DATE NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FestiveGreeting_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FestiveGreeting_isActive_startDate_endDate_idx" ON "FestiveGreeting"("isActive", "startDate", "endDate");
