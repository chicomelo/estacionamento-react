-- DropIndex
DROP INDEX "VehicleSpot_parkingSpotId_key";

-- AlterTable
ALTER TABLE "VehicleSpot" ADD COLUMN "endedAt" DATETIME;
ALTER TABLE "VehicleSpot" ADD COLUMN "feeCents" INTEGER;
