'use client';
import React, { useState } from "react";

// UI
import { CustomSelectWithSearch } from "@/shared/ui/custom-select-with-search/CustomSelectWithSearch";
import { ButtonLink } from "@/shared/ui/buttons/button/ButtonLink";

// Types
import type { IRestaurantsListItem } from "@/modules/restaurants/models/restaurant.dto";

import clsx from "clsx";

import styles from "./RestaurantSelector.module.scss";

interface IRestaurantSelectorProps {
    restaurants: IRestaurantsListItem[];
}

export const RestaurantSelector: React.FC<IRestaurantSelectorProps> = ({restaurants}) => {
    const [restaurantId, setRestaurantId] = useState('');
    const selectedRestaurant = restaurants.find((restaurant) => restaurant.id === restaurantId);
    const restaurantsOptions = restaurants.map((restaurant) => {
        return {
            label: `${restaurant.name}, ${restaurant.address}`,
            value: restaurant.id,
        }
    })
    return (
        <section className={styles['restaurant-selector']}>
            <h1 className={styles['restaurant-selector__title']}>Выберите ресторана для редактирования:</h1>
            <div className={styles['restaurant-selector__select-wrapper']}>
                <CustomSelectWithSearch
                    name="restaurantId"
                    label="Ресторан"
                    placeholder="Поиск по названию..."
                    options={restaurantsOptions}
                    value={restaurantId}
                    onChangeValue={setRestaurantId}
                />
                <ButtonLink 
                    variant="green"
                    className={clsx(
                        styles['restaurant-selector__link'],
                        restaurantId && styles['is-visible']
                    )}
                    href={`/admin/restaurants/${restaurantId}/edit`}
                >
                    Редактировать
                </ButtonLink>
            </div>
            
            {selectedRestaurant && (
                <p className={styles['restaurant-selector__selection']}>
                    Выбран ресторан: <strong>{selectedRestaurant.name}</strong>
                </p>
            )}
        </section>
    );
};