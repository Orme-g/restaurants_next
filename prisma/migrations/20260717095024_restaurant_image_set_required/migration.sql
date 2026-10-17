/*
  Warnings:

  - Made the column `main_image_id` on table `restaurants` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "restaurants" DROP CONSTRAINT "restaurants_main_image_id_fkey";

-- AlterTable
ALTER TABLE "restaurants" ALTER COLUMN "main_image_id" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "restaurants" ADD CONSTRAINT "restaurants_main_image_id_fkey" FOREIGN KEY ("main_image_id") REFERENCES "media_assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
