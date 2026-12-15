/*
  Warnings:

  - The values [SLIP_ON] on the enum `Fastening` will be removed. If these variants are still used in the database, this will fail.
  - The values [UNISEX] on the enum `Gender` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `ageGroup` on the `Shoe` table. All the data in the column will be lost.
  - You are about to drop the column `school` on the `Shoe` table. All the data in the column will be lost.

*/
-- Reconcile data before removing enum values that are no longer in the Prisma schema.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_enum
    JOIN pg_type ON pg_enum.enumtypid = pg_type.oid
    WHERE pg_type.typname = 'Fastening'
      AND pg_enum.enumlabel = 'SLIP_ON'
  ) THEN
    UPDATE "Shoe"
    SET "fastening" = 'LACE'::text::"Fastening"
    WHERE "fastening"::text = 'SLIP_ON';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_enum
    JOIN pg_type ON pg_enum.enumtypid = pg_type.oid
    WHERE pg_type.typname = 'Gender'
      AND pg_enum.enumlabel = 'UNISEX'
  ) THEN
    UPDATE "Shoe"
    SET "gender" = 'BOYS'::text::"Gender"
    WHERE "gender"::text = 'UNISEX';
  END IF;
END $$;

-- AlterEnum
BEGIN;
CREATE TYPE "Fastening_new" AS ENUM ('VELCRO', 'LACE', 'BUCKLE');
ALTER TABLE "Shoe" ALTER COLUMN "fastening" TYPE "Fastening_new" USING ("fastening"::text::"Fastening_new");
ALTER TYPE "Fastening" RENAME TO "Fastening_old";
ALTER TYPE "Fastening_new" RENAME TO "Fastening";
DROP TYPE "public"."Fastening_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "Gender_new" AS ENUM ('BOYS', 'GIRLS');
ALTER TABLE "Shoe" ALTER COLUMN "gender" TYPE "Gender_new" USING ("gender"::text::"Gender_new");
ALTER TYPE "Gender" RENAME TO "Gender_old";
ALTER TYPE "Gender_new" RENAME TO "Gender";
DROP TYPE "public"."Gender_old";
COMMIT;

-- AlterTable
ALTER TABLE "Shoe" DROP COLUMN "ageGroup",
DROP COLUMN "school";

-- DropEnum
DROP TYPE "AgeGroup";
