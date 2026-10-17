import React from "react";
import Link from "next/link";
import Rating from "@mui/material/Rating";
import styles from "./RestaurantCard.module.scss";

import type { IRestaurantCardContent } from "@/modules/restaurants/models/restaurant.types";

interface IRestaurantCardProps {
    image: string;
    name: string;
    restId: string;
    content: IRestaurantCardContent;
    slug: string;
}

const RestaurantCard: React.FC<IRestaurantCardProps> = ({ image, name, content, slug }) => {
    const {rating, description, bill, cousines} = content;
    return (
        <Link href={`/restaurants/${slug}`} className={styles["restaurant-card"]}>
            <div className={styles["restaurant-card__image"]}>
                <img src={image} alt={slug} />
            </div>
            <div className={styles["restaurant-card__content"]}>
                {name?.trim() ? <div className={styles["restaurant-card__title"]}>{name}</div> : null}
                {description?.trim() ? <div className={styles["restaurant-card__description"]}>{description}</div> : null}
                {cousines?.trim() ? <div className={styles["restaurant-card__cousines"]}>{cousines}</div> : null}
                {bill ? <div className={styles["restaurant-card__bill"]}>{bill}₽</div> : null}
                {rating ? <div className={styles["restaurant-card__rating"]}><Rating value={rating} size="medium"readOnly precision={0.5}/></div> : null}
            </div>
        </Link>
    );
};

export default RestaurantCard;
