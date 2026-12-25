-- AlterTable
ALTER TABLE "SubscriptionPlan" ADD COLUMN     "includes" TEXT[] DEFAULT ARRAY[]::TEXT[];
