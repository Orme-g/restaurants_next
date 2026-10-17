/*
  Warnings:

  - You are about to drop the column `additional_created_at` on the `reviews` table. All the data in the column will be lost.
  - You are about to drop the column `additional_text` on the `reviews` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "reviews" DROP COLUMN "additional_created_at",
DROP COLUMN "additional_text";
