-- CreateTable
CREATE TABLE "user_favorite_restaurants" (
    "user_id" UUID NOT NULL,
    "restaurant_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_favorite_restaurants_pkey" PRIMARY KEY ("user_id","restaurant_id")
);

-- CreateIndex
CREATE INDEX "user_favorite_restaurants_restaurant_id_idx" ON "user_favorite_restaurants"("restaurant_id");

-- AddForeignKey
ALTER TABLE "user_favorite_restaurants" ADD CONSTRAINT "user_favorite_restaurants_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_favorite_restaurants" ADD CONSTRAINT "user_favorite_restaurants_restaurant_id_fkey" FOREIGN KEY ("restaurant_id") REFERENCES "restaurants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
