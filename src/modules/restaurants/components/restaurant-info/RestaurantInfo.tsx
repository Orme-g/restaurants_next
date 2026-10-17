import React from "react";

import { Rating } from "@mui/material";
import { FavoriteButton } from "@/modules/users/components/favorite-button/FavoriteButton";
import type { IRestaurantScheduleItem } from "../../models/restaurant.types";
import styles from "./RestaurantInfo.module.scss";

interface IRestaurantInfoProps {
    restId: string;
    name: string;
    averageRating: number;
    ratingCount: number;
    cousine: string;
    adress: string;
    subway?: string[];
    bill?: number | null;
    phone?: string | null;
    workingHours: IRestaurantScheduleItem[];
}
export const RestaurantInfo: React.FC<IRestaurantInfoProps> = ({
    restId,
    // name,
    averageRating,
    ratingCount,
    cousine,
    adress,
    subway,
    bill,
    phone,
    workingHours,
}) => {
    return (
        <div className={styles["restaurant-info"]}>
            <div className={styles["restaurant-info__favourite-button"]}>
                <FavoriteButton restaurantId={restId} />
            </div>

            <div className={styles["restaurant-info__rating"]}>
                Рейтинг: <br />
                <div className={styles["restaurant-info__rating_stars-and-marks"]}>
                    <div>
                        <Rating
                            name="read-only"
                            value={averageRating}
                            precision={0.1}
                            readOnly
                            size="large"
                        />
                    </div>

                    <div className={styles["restaurant-info__rating_marks-amount"]}>
                        ({ratingCount})
                    </div>
                </div>
            </div>
            <ul className={styles["restaurant-info__list"]}>
                <li className={styles["restaurant-info__item"]}>
                    <p className={styles["restaurant-info__item-title"]}>Кухня:</p>
                    <div className={styles["restaurant-info__item-value"]}>{cousine}</div>
                </li>
                {workingHours.length > 0 && 
                    <li className={styles["restaurant-info__item"]}>
                        <p className={styles["restaurant-info__item-title"]}>Время работы:</p>
                        <div className={styles["restaurant-info__item-value"]}>
                            {workingHours.map((item, index) => {
                                return <p key={index} className={styles["restaurant-info__schedule-item"]}>
                                    <span className={styles["restaurant-info__schedule-days"]}>{item.days}: </span>
                                    <span className={styles["restaurant-info__schedule-time"]}>{item.from} - {item.to}</span>
                                </p>
                            })}
                        </div>

                    </li>
                }
                <li className={styles["restaurant-info__item"]}>
                    <p className={styles["restaurant-info__item-title"]}>Адрес:</p>
                    <div className={styles["restaurant-info__item-value"]}>{adress}</div>
                </li>
                {subway && subway.length > 0 && 
                <li className={styles["restaurant-info__item"]}>
                    <p className={styles["restaurant-info__item-title"]}>Метро:</p>
                    <div className={styles["restaurant-info__item-value"]}>
                        {subway.map((station) => (
                            <span key={station}>
                                {station}
                            </span>
                        ))}
                    </div>
                </li>
                }
                {bill && 
                <li className={styles["restaurant-info__item"]}>
                    <p className={styles["restaurant-info__item-title"]}>Средний чек:</p>
                    <div className={styles["restaurant-info__item-value"]}>{bill} &#8381;</div>
                </li>
                }
                {phone && 
                <li className={styles["restaurant-info__item"]}>
                    <p className={styles["restaurant-info__item-title"]}>Телефон:</p>
                    <div className={styles["restaurant-info__item-value"]}>{phone}</div>
                </li>
                }
            </ul>
        </div>
    );
};
