-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('BOYS', 'GIRLS', 'UNISEX');

-- CreateEnum
CREATE TYPE "Fastening" AS ENUM ('VELCRO', 'LACE', 'BUCKLE', 'SLIP_ON');

-- CreateEnum
CREATE TYPE "AgeGroup" AS ENUM ('NURSERY', 'LOWER_PRIMARY', 'UPPER_PRIMARY', 'HIGH_SCHOOL');

-- CreateTable
CREATE TABLE "Shoe" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "price" INTEGER NOT NULL,
    "gender" "Gender" NOT NULL,
    "color" TEXT NOT NULL,
    "fastening" "Fastening" NOT NULL,
    "ageGroup" "AgeGroup" NOT NULL,
    "material" TEXT,
    "school" TEXT,
    "images" TEXT[],
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Shoe_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Variant" (
    "id" TEXT NOT NULL,
    "shoeId" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "inStock" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Variant_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Shoe_slug_key" ON "Shoe"("slug");

-- CreateIndex
CREATE INDEX "Variant_shoeId_idx" ON "Variant"("shoeId");

-- CreateIndex
CREATE UNIQUE INDEX "Variant_shoeId_size_key" ON "Variant"("shoeId", "size");

-- AddForeignKey
ALTER TABLE "Variant" ADD CONSTRAINT "Variant_shoeId_fkey" FOREIGN KEY ("shoeId") REFERENCES "Shoe"("id") ON DELETE CASCADE ON UPDATE CASCADE;
