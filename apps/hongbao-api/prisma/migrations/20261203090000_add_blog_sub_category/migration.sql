-- AlterTable
ALTER TABLE "Blog" ADD COLUMN     "subCategoryId" TEXT;

-- CreateTable
CREATE TABLE "BlogSubCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "categoryId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BlogSubCategory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BlogSubCategory_categoryId_idx" ON "BlogSubCategory"("categoryId");

-- CreateIndex
CREATE UNIQUE INDEX "BlogSubCategory_categoryId_name_key" ON "BlogSubCategory"("categoryId", "name");

-- CreateIndex
CREATE INDEX "Blog_subCategoryId_idx" ON "Blog"("subCategoryId");

-- AddForeignKey
ALTER TABLE "Blog" ADD CONSTRAINT "Blog_subCategoryId_fkey" FOREIGN KEY ("subCategoryId") REFERENCES "BlogSubCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BlogSubCategory" ADD CONSTRAINT "BlogSubCategory_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "BlogCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;
