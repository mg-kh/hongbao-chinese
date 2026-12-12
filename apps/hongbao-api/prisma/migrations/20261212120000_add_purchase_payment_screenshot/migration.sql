-- AlterTable
-- Payment slip uploaded at checkout. Nullable: orders placed before this
-- change have none; the API requires it for new orders.
ALTER TABLE "Purchase" ADD COLUMN "paymentScreenshotUrl" TEXT;
