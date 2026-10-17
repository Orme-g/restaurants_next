'use client';
import React from 'react';

// UI
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs'
import { RestaurantDescription } from '../restaurant-description/RestaurantDescription';
import { RestaurantMenus } from '../restaurant-menus/RestaurantMenus';
import { RestaurantMap } from '../restaurant-map/RestaurantMap';
import { ReviewsBlock } from '@/modules/reviews/components/reviews-block/ReviewsBlock';

// Types
import { IRestaurantTabsData } from '../../models/restaurant.types';

import styles from './RestaurantTabs.module.scss';



interface IRestaurantTabsProps {
    tabsData: IRestaurantTabsData;
}
export const RestaurantTabs: React.FC<IRestaurantTabsProps> = ({tabsData}) => {
    const {id, name, address, description, menus, latitude, longitude} = tabsData;
    return (
        <Tabs className={styles['restautant-tabs']}>
            <TabList className={styles['restautant-tabs__list']}>
                { description && 
                    <Tab
                    className={styles['restautant-tabs__tab']}
                    selectedClassName={styles['restautant-tabs__tab--active']}
                    disabledClassName={styles['restautant-tabs__tab--disabled']}
                    >
                        О ресторане
                    </Tab>
                }
                { menus.length > 0 &&
                    <Tab
                    className={styles['restautant-tabs__tab']}
                    selectedClassName={styles['restautant-tabs__tab--active']}
                    disabledClassName={styles['restautant-tabs__tab--disabled']}
                    >
                        Меню
                    </Tab>
                }
                <Tab
                className={styles['restautant-tabs__tab']}
                selectedClassName={styles['restautant-tabs__tab--active']}
                disabledClassName={styles['restautant-tabs__tab--disabled']}
                >
                    Отзывы
                </Tab>
                { latitude && longitude &&
                <Tab
                className={styles['restautant-tabs__tab']}
                selectedClassName={styles['restautant-tabs__tab--active']}
                disabledClassName={styles['restautant-tabs__tab--disabled']}
                >
                    Карта
                </Tab>
                }
            </TabList>
            { description && 
                <TabPanel 
                className={styles['restautant-tabs__tab-panel']}
                selectedClassName={styles['restautant-tabs__tab-panel--active']}
                >
                    <RestaurantDescription description={description} />
                </TabPanel>
            }
            { menus.length > 0 &&
                <TabPanel>
                    <RestaurantMenus menus={menus}/>
                </TabPanel>
            }
            <TabPanel>
               <ReviewsBlock restaurantId={id} />
            </TabPanel>
            { latitude && longitude && 
                <TabPanel
                forceRender
                className={styles['restautant-tabs__tab-panel']}
                selectedClassName={styles['restautant-tabs__tab-panel--active']}
                >
                    <RestaurantMap name={name} address={address} longitude={longitude} latitude={latitude} />
                </TabPanel>
            }
        </Tabs>
    );
};
