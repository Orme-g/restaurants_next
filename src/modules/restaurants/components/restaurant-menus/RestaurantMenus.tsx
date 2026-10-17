import type { IRestaurantMenuItem } from "../../models/restaurant.types";

import styles from './RestaurantMenus.module.scss';

interface IRestaurantMenusProps {
    menus: IRestaurantMenuItem[];
}

export const RestaurantMenus = ({menus}: IRestaurantMenusProps) => {
    return (
        <div className={styles['restaurant-menus']}>
            <ul className={styles['restaurant-menus__list']}>
                {menus.map((menu, index) => {
                    const {title, url} = menu;
                    return (
                        <li key={index} className={styles['restaurant-menus__item']}>
                            <a href={url} className={styles['restaurant-menus__link']} target="_blank" rel="noopener noreferrer">{title}</a>
                        </li>
                    )
                })}
            </ul>
        </div>
    )
};
