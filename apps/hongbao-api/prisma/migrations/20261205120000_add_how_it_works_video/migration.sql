-- CreateTable
CREATE TABLE "HowItWorksVideo" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HowItWorksVideo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "HowItWorksVideo_isActive_sortOrder_idx" ON "HowItWorksVideo"("isActive", "sortOrder");
