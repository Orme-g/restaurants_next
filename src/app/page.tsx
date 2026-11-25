import { RestaurantSearchBar } from "@/modules/restaurants/components/restaurant-search-bar/RestaurantSearchBar";
import CardsGrid from "@/widgets/last-added-restaurants/ui/CardsGrid";
// import RestaurantSelection from "@/widgets/restaurant-selection/ui/RestaurantSelection";
// import { getRestaurantsBySortCriteria } from "@/entities/restaurant/services/restaurant.service";

// SQL
import { getNewlyAddedRestaurants } from "@/modules/restaurants/services/restaurant.service";

import styles from "./page.module.scss";

export default async function Home() {
    // SQL
    const restaurantsData = await getNewlyAddedRestaurants(6);
    
    // Mongo - реализовать с новой БД
    // const cheapRestaurants = await getRestaurantsBySortCriteria('cheap', 6);
    // const expensiveRestaurants = await getRestaurantsBySortCriteria('expensive', 6);
    // const bestRestaurants = await getRestaurantsBySortCriteria('best', 6);
    return (
        <>
            <section className={styles["intro"]}>
                <div className={styles["intro__search-bar"]}>
                    <RestaurantSearchBar />
                </div>
            </section>
            <section className={styles["last-added-restaurants"]}>
                <CardsGrid title={'Последние добавленные рестораны'} cards={restaurantsData} />
            </section>
            {/* <section className={styles["restaurant-selections"]}>
                <div className={styles["restaurant-selections__title"]}>Наши подборки для вас</div>
                <RestaurantSelection title={"Самые доступные рестораны"} data={cheapRestaurants} />
                <RestaurantSelection title={"Самые дорогие рестораны"} data={expensiveRestaurants} />
                <RestaurantSelection title={"Самый высокий рейтинг"} data={bestRestaurants} />
            </section> */}
        </>
    );
}
