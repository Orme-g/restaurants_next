// UI imports
import { CarouselImages } from "@/shared/ui/carousel/CarouselImages";
import { RestaurantInfo } from "@/modules/restaurants/components/restaurant-info/RestaurantInfo";
import { Rating } from "@mui/material";
import { RestaurantTabs } from "@/modules/restaurants/components/restaurant-tabs/RestaurantTabs";



// API imports
import { getRestaurantProfile } from "@/modules/restaurants/services/restaurant.service";

// Helpers 
import { prepareCousineList } from "@/modules/restaurants/lib/prepareCousineList";
import { buildImageUrl } from "@/shared/lib/buildImageUrl";

// Types & Styles

import styles from './page.module.scss';

const Restaurant = async ({ params }: { params: Promise<{slug: string}> }) => {
    const { slug } = await params;
    const restaurant = await getRestaurantProfile(slug);
    if (!restaurant) {
        return;
    }
    const { name, images, id, averageBill, cuisines, address, phone, workingHours, menus, description, longitude, latitude } = restaurant;
    const cuisinesNames = cuisines.map((cuisine) => cuisine.cuisine.name);
    const galleryUrls = images.map((image) => buildImageUrl(image.media.bucket, image.media.key));
    const tabsData = {id, name, address, description, menus, latitude, longitude};
    return (
        <div className={styles["restaurant-page"]}>
            <div className={styles["restaurant-page__header"]}>
                <div className={styles["restaurant-page__title"]}>{name}</div>
                <div className={styles["restaurant-page__rating"]}>
                    <div className={styles["restaurant-page__rating-stars"]}>
                        <Rating
                            name="read-only"
                            value={4.5}
                            precision={0.1}
                            readOnly
                            size="large"
                        />
                    </div>
                    <span className={styles["restaurant-page__rating-count"]}>
                        (200)
                    </span>
                </div>
            </div>
            <div className={styles["restaurant-page__wrapper"]}>
                <div className={styles["restaurant-page__slider"]}>
                    <CarouselImages images={galleryUrls} />
                </div>
                <div className={styles["restaurant-page__info"]}>
                    <RestaurantInfo
                        restId={id}
                        name={name}
                        averageRating={4.5}
                        bill={averageBill}
                        ratingCount={200}
                        cousine={prepareCousineList(cuisinesNames)}
                        adress={address}
                        workingHours={workingHours}
                        // subway={subway}
                        phone={phone}
                    />
                </div>
                <div className={styles["restaurant-page__tabs"]}>
                    <RestaurantTabs tabsData={tabsData} />
                </div>
            </div>
        </div>
    )
};

export default Restaurant;
