-- DropIndex
DROP INDEX "reviews_restaurant_id_status_created_at_idx";

-- CreateIndex
CREATE INDEX "reviews_restaurant_id_status_updated_at_id_idx" ON "reviews"("restaurant_id", "status", "updated_at", "id");
