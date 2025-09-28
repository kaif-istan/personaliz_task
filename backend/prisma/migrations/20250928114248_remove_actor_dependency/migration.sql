/*
  Warnings:

  - You are about to drop the column `actorId` on the `video_requests` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "video_requests" DROP CONSTRAINT "video_requests_actorId_fkey";

-- AlterTable
ALTER TABLE "video_requests" DROP COLUMN "actorId";
