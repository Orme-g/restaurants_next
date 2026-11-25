"use client";
import React, {useMemo} from "react";

// UI
import { CustomSelectWithSearch } from "@/shared/ui/custom-select-with-search/CustomSelectWithSearch";
import { IconClose } from "@/shared/icons/IconClose";

// Types
import type { IRestaurantsListItem } from "@/modules/restaurants/models/restaurant.dto";


interface IArticleRestaurantSelectorProps {
    restaurants: IRestaurantsListItem[];
    value: string[];
    onChange: (value: string[]) => void;
}

import styles from './ArticleRestaurantSelector.module.scss';

export const ArticleRestaurantSelector: React.FC<IArticleRestaurantSelectorProps> = ({restaurants, value: selectedRestaurantsIds, onChange}) => {
    const restaurantsMap = useMemo(() => {
        return new Map(restaurants.map((restaurant) => [restaurant.id, restaurant]))
    }, [restaurants]);

    const handleSelectRestaurant = (restaurantId: string) => {
        if (!selectedRestaurantsIds.includes(restaurantId)) {
            onChange([...selectedRestaurantsIds, restaurantId]);
        }
    };

    const handleDeleteRestaurant = (restaurantId: string) => {
        onChange(selectedRestaurantsIds.filter((id) => id !== restaurantId));
    };
    
    const preparedOptions = restaurants.map((option) => {
        return {
            label: `${option.name}, ${option.address}`,
            value: option.id,
        };
    });

    const selectedRestaurants = selectedRestaurantsIds.map((id) => restaurantsMap.get(id)).filter((restaurant) => restaurant !== undefined);

    return (
        <div className={styles['article-restaurant-selector']}>
            <CustomSelectWithSearch 
                label="Относится к ..."
                options={preparedOptions} 
                value={''} 
                onChangeValue={handleSelectRestaurant}
            />
            { selectedRestaurants.length > 0 && 
                <ul className={styles['article-restaurant-selector__list']}>
                    {selectedRestaurants.map((restaurant) => {
                        return (
                            <li className={styles['article-restaurant-selector__item']} key={restaurant.id}>
                                <p className={styles['article-restaurant-selector__restaurant-name']}>{`${restaurant.name}, ${restaurant.address}`}</p>
                                <button className={styles['article-restaurant-selector__delete-btn']} 
                                    type="button" 
                                    onClick={() => handleDeleteRestaurant(restaurant.id)}
                                >
                                    <IconClose />
                                </button>
                            </li>
                        )
                    })}
                </ul>
            }
        </div>
    )
};