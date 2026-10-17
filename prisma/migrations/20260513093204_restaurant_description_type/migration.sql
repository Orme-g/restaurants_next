/*
  Warnings:

  - The `description` column on the `restaurants` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "restaurants" DROP COLUMN "description",
ADD COLUMN     "description" JSONB;
