-- CreateEnum
CREATE TYPE "run_status" AS ENUM ('open', 'live', 'final', 'expired', 'canceled');

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "favoriteTeam" TEXT,
ADD COLUMN     "onboardedAt" TIMESTAMP(3),
ADD COLUMN     "usernameKey" TEXT;

-- CreateTable
CREATE TABLE "runs" (
    "id" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "status" "run_status" NOT NULL DEFAULT 'open',
    "cap" INTEGER NOT NULL,
    "date" TEXT NOT NULL,
    "lockAt" TIMESTAMP(3) NOT NULL,
    "message" TEXT,
    "games" JSONB,
    "winnerId" TEXT,
    "decidedBy" TEXT,
    "settledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "runs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "run_entries" (
    "id" TEXT NOT NULL,
    "runId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "lineup" JSONB NOT NULL,
    "guess" INTEGER NOT NULL,
    "lines" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "run_entries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "runs_status_lockAt_idx" ON "runs"("status", "lockAt");

-- CreateIndex
CREATE INDEX "run_entries_userId_idx" ON "run_entries"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "run_entries_runId_userId_key" ON "run_entries"("runId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "run_entries_runId_role_key" ON "run_entries"("runId", "role");

-- CreateIndex
CREATE UNIQUE INDEX "users_usernameKey_key" ON "users"("usernameKey");

-- AddForeignKey
ALTER TABLE "runs" ADD CONSTRAINT "runs_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "run_entries" ADD CONSTRAINT "run_entries_runId_fkey" FOREIGN KEY ("runId") REFERENCES "runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "run_entries" ADD CONSTRAINT "run_entries_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

