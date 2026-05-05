import React from "react";
import CarouselCards from "@/shared/ui/carousel/CarouselCards";
import RestaurantCard from "@/modules/restaurants/components/restaurant-card/ui/RestaurantCard";
import prepareCousineList from "@/entities/restaurant/lib/prepareCousineList";
import styles from "./RestaurantSelection.module.scss";
import type {
    TRestaurant,
    IContent,
} from "@/modules/restaurants/models/restaurant.types";

interface IRestaurantSelection {
    title: string;
    data: TRestaurant[];
}

const RestaurantSelection: React.FC<IRestaurantSelection> = async ({ title, data }) => {
    const cards = data.map((restaurant) => {
        const { name, _id, title_image, cousine, bill, averageRating } = restaurant;
        const cousineString = prepareCousineList(cousine);
        const content: IContent = {bill, cousines: cousineString, rating: averageRating};
        return (
            <RestaurantCard
                key={_id}
                image={title_image}
                restId={_id!}
                name={name}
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
