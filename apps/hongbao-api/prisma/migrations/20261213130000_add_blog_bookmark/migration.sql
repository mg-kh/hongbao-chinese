-- CreateTable
-- Posts a signed-in reader saved to read later. Rows go with the user or the
-- post when either is deleted.
CREATE TABLE "BlogBookmark" (
    "userId" TEXT NOT NULL,
    "blogId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BlogBookmark_pkey" PRIMARY KEY ("userId","blogId")
);

-- CreateIndex
CREATE INDEX "BlogBookmark_userId_createdAt_idx" ON "BlogBookmark"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "BlogBookmark_blogId_idx" ON "BlogBookmark"("blogId");

-- AddForeignKey
ALTER TABLE "BlogBookmark" ADD CONSTRAINT "BlogBookmark_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BlogBookmark" ADD CONSTRAINT "BlogBookmark_blogId_fkey" FOREIGN KEY ("blogId") REFERENCES "Blog"("id") ON DELETE CASCADE ON UPDATE CASCADE;
