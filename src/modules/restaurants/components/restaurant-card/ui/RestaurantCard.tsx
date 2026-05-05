import React from "react";
import Link from "next/link";
import Rating from "@mui/material/Rating";
import styles from "./RestaurantCard.module.scss";

import type { IContent } from "../../../models/restaurant.types";

interface IRestaurantCardProps {
    image: string;
    name: string;
    restId: string;
    content: IContent;
}

const RestaurantCard: React.FC<IRestaurantCardProps> = ({ image, name, restId, content }) => {
    const {rating, description, bill, cousines} = content;
    return (
        <Link href={`/restaurant/${restId}`} className={styles["restaurant-card"]}>
            <div className={styles["restaurant-card__image"]}>
                <img src={image} alt="restaurant-image" />
            </div>
            <div className={styles["restaurant-card__content"]}>
                {name?.trim() ? <div className={styles["restaurant-card__title"]}>{name}</div> : null}
                {description?.trim() ? <div className={styles["restaurant-card__description"]}>{description}</div> : null}
                {cousines?.trim() ? <div className={styles["restaurant-card__cousines"]}>{cousines}</div> : null}
                {typeof bill === 'number' ? <div className={styles["restaurant-card__bill"]}>{bill}₽</div> : null}
                {typeof rating === 'number' ? <div className={styles["restaurant-card__rating"]}><Rating value={rating} size="medium"readOnly precision={0.5}/></div> : null}
            </div>
        </Link>
    );
};

export default RestaurantCard;
