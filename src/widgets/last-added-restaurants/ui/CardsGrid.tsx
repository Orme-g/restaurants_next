import React from "react";
import styles from "./CardsGrid.module.scss";
import RestaurantCard from "@/modules/restaurants/components/restaurant-card/ui/RestaurantCard";
import type { TRestaurant } from "@/modules/restaurants/models/restaurant.types";
import type { IContent } from "@/modules/restaurants/models/restaurant.types";

interface ICardsGrid {
    title: string;
    cards: TRestaurant[];
}

const CardsGrid: React.FC<ICardsGrid> = async ({title, cards}) => {

    const restaurantCards = cards.map((data) => {
        const { _id, title_image, name, short_description } = data;
        const content: IContent = { description: short_description };
        return (
            <RestaurantCard
                key={_id}
                restId={_id!}
                name={name}
                image={title_image}
                content={content}
            />
        );
    });
    return (
        <>
            <section className={styles["cards-grid"]}>
                <div className={styles["cards-grid__title"]}>
                    {title}
                </div>
                <div className={styles["cards-grid__cards-list"]}>
                    {restaurantCards}
                </div>
            </section>
        </>
    );
};

export default CardsGrid;
