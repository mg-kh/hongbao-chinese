-- AlterTable
ALTER TABLE "HowItWorksVideo" ADD COLUMN     "showOnHomePage" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "HowItWorksVideo_isActive_showOnHomePage_sortOrder_idx" ON "HowItWorksVideo"("isActive", "showOnHomePage", "sortOrder");
