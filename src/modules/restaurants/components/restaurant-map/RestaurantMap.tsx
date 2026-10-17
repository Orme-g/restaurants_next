import React from 'react';

import { YandexMap } from '@/shared/ui/yandex-map/YandexMap';

import styles from './RestaurantMap.module.scss';

interface IRestaurantMapProps {
    name: string;
    address: string;
    longitude: number;
    latitude: number;
}

export const RestaurantMap: React.FC<IRestaurantMapProps> = ({name, address, longitude, latitude}) => {

    return (
        <div className={styles['restaurant-map']}>
            <YandexMap 
                longitude={longitude} 
                latitude={latitude} 
                marker={{title: name, subtitle: address}}
            />
        </div>
    )

};
