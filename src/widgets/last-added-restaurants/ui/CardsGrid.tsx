import React from "react";
import styles from "./CardsGrid.module.scss";
import RestaurantCard from "@/modules/restaurants/components/restaurant-card/ui/RestaurantCard";
import type { IRestaurantCardData } from "@/modules/restaurants/models/restaurant.types";
import type { IRestaurantCardContent } from "@/modules/restaurants/models/restaurant.types";

interface ICardsGrid {
    title: string;
    cards: IRestaurantCardData[];
}

const CardsGrid: React.FC<ICardsGrid> = async ({title, cards}) => {

    const restaurantCards = cards.map((data) => {
        const { id, image, name, shortDescription, slug } = data;
        const content: IRestaurantCardContent = { description: shortDescription };
        return (
            <RestaurantCard
                key={id}
                restId={id}
                name={name}
                image={image}
                content={content}
                slug={slug}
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
