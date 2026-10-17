/*
  Warnings:

  - Made the column `working_hours` on table `restaurants` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "restaurants" ADD COLUMN     "menus" JSONB NOT NULL DEFAULT '[]',
ALTER COLUMN "working_hours" SET NOT NULL,
ALTER COLUMN "working_hours" SET DEFAULT '[]';
