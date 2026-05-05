import React from "react";
import RestaurantSearchBar from "@/features/restaurant/restaurant-serach/ui/RestaurantSearchBar";
import CardsGrid from "@/widgets/last-added-restaurants/ui/CardsGrid";
import RestaurantSelection from "@/widgets/restaurant-selection/ui/RestaurantSelection";
import { getNewlyAddedRestaurants, getRestaurantsBySortCriteria } from "@/entities/restaurant/services/restaurant.service";

import styles from "./page.module.scss";
import { connectMongoose } from "@/core/db/mongoose";

export default async function Home() {
    await connectMongoose();
    const restaurantsData = await getNewlyAddedRestaurants(6);
    const cheapRestaurants = await getRestaurantsBySortCriteria('cheap', 6);
    const expensiveRestaurants = await getRestaurantsBySortCriteria('expensive', 6);
    const bestRestaurants = await getRestaurantsBySortCriteria('best', 6);
    return (
        <>
            <section className={styles["hero"]}>
                <div className={styles["hero__search-bar"]}>
                    <RestaurantSearchBar />
                </div>
            </section>
            <section className={styles["last-added-restaurants"]}>
                <CardsGrid title={'Последние добавленные рестораны'} cards={restaurantsData} />
            </section>
            <section className={styles["restaurant-selections"]}>
                <div className={styles["restaurant-selections__title"]}>Наши подборки для вас</div>
                <RestaurantSelection title={"Самые доступные рестораны"} data={cheapRestaurants} />
                <RestaurantSelection title={"Самые дорогие рестораны"} data={expensiveRestaurants} />
                <RestaurantSelection title={"Самый высокий рейтинг"} data={bestRestaurants} />
            </section>
        </>
    );
}
