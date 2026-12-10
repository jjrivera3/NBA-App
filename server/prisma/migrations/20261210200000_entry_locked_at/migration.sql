-- AlterTable
ALTER TABLE "run_entries" ADD COLUMN     "lockedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Fives already in: locked in when they were created.
UPDATE "run_entries" SET "lockedAt" = "createdAt";
