-- CreateEnum
CREATE TYPE "VideoStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "WhatsAppStatus" AS ENUM ('SENT', 'DELIVERED', 'READ', 'FAILED');

-- CreateEnum
CREATE TYPE "LogLevel" AS ENUM ('INFO', 'WARN', 'ERROR', 'DEBUG');

-- CreateTable
CREATE TABLE "actors" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "voiceId" TEXT,
    "imageUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "actors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "video_requests" (
    "id" TEXT NOT NULL,
    "userName" TEXT NOT NULL,
    "userCity" TEXT NOT NULL,
    "userPhone" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "status" "VideoStatus" NOT NULL DEFAULT 'PENDING',
    "synclabsJobId" TEXT,
    "synclabsVideoUrl" TEXT,
    "whatsappMessageId" TEXT,
    "whatsappStatus" "WhatsAppStatus",
    "originalVideoUrl" TEXT,
    "personalizedVideoUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "video_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "video_logs" (
    "id" TEXT NOT NULL,
    "videoRequestId" TEXT NOT NULL,
    "level" "LogLevel" NOT NULL,
    "message" TEXT NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "video_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "actors_name_key" ON "actors"("name");

-- AddForeignKey
ALTER TABLE "video_requests" ADD CONSTRAINT "video_requests_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "actors"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "video_logs" ADD CONSTRAINT "video_logs_videoRequestId_fkey" FOREIGN KEY ("videoRequestId") REFERENCES "video_requests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
