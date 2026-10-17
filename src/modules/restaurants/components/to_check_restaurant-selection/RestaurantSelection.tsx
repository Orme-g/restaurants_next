import React from "react";
import CarouselCards from "@/shared/ui/carousel/CarouselCards";
import RestaurantCard from "@/modules/restaurants/components/restaurant-card/ui/RestaurantCard";
import { prepareCousineList } from "@/modules/restaurants/lib/prepareCousineList";
import styles from "./RestaurantSelection.module.scss";
import type {
    IRestaurantCardData,
    IRestaurantCardContent,
} from "@/modules/restaurants/models/restaurant.types";

interface IRestaurantSelection {
    title: string;
    restaurants: IRestaurantCardData[];
}

const RestaurantSelection: React.FC<IRestaurantSelection> = ({ title, restaurants }) => {
    const cards = restaurants.map((restaurant) => {
        const { id, name, slug, image, cuisines, bill, rating } = restaurant;
        let cuisinesString;
        if (cuisines) {
            cuisinesString = prepareCousineList(cuisines);
        }
        const content: IRestaurantCardContent = {bill, cousines: cuisinesString, rating};
        return (
            <RestaurantCard
                key={id}
                image={image}
                restId={id}
                name={name}
                slug={slug}
                content={content}
            />
        );
    });
    return (
        <article>
            <div className={styles["selection__title"]}>{title}</div>
            <CarouselCards cards={cards} />
        </article>
    );
};
export default RestaurantSelection;
