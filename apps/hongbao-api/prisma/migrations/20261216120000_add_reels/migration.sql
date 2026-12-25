-- CreateTable
CREATE TABLE "ReelCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReelCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Reel" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "coverImage" TEXT,
    "categoryId" TEXT NOT NULL,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Reel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReelSeason" (
    "id" TEXT NOT NULL,
    "reelId" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "title" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReelSeason_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReelEpisode" (
    "id" TEXT NOT NULL,
    "seasonId" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "videoUrl" TEXT NOT NULL,
    "thumbnailUrl" TEXT,
    "duration" INTEGER,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReelEpisode_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ReelCategory_name_key" ON "ReelCategory"("name");

-- CreateIndex
CREATE INDEX "Reel_categoryId_idx" ON "Reel"("categoryId");

-- CreateIndex
CREATE INDEX "Reel_published_publishedAt_idx" ON "Reel"("published", "publishedAt");

-- CreateIndex
CREATE UNIQUE INDEX "ReelSeason_reelId_number_key" ON "ReelSeason"("reelId", "number");

-- CreateIndex
CREATE INDEX "ReelEpisode_published_createdAt_idx" ON "ReelEpisode"("published", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ReelEpisode_seasonId_number_key" ON "ReelEpisode"("seasonId", "number");

-- AddForeignKey
ALTER TABLE "Reel" ADD CONSTRAINT "Reel_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "ReelCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReelSeason" ADD CONSTRAINT "ReelSeason_reelId_fkey" FOREIGN KEY ("reelId") REFERENCES "Reel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReelEpisode" ADD CONSTRAINT "ReelEpisode_seasonId_fkey" FOREIGN KEY ("seasonId") REFERENCES "ReelSeason"("id") ON DELETE CASCADE ON UPDATE CASCADE;

