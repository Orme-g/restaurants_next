import { requireAdmin } from "@/modules/admin/guards/requireAdmin";
import { getAllRestaurantsList } from '@/modules/restaurants/services/restaurant.service';

// UI
import { ButtonLink } from "@/shared/ui/buttons/button/ButtonLink";
import { RestaurantSelector } from '@/modules/admin/components/restaurant-selector/RestaurantSelector';

import styles from './page.module.scss';

export default async function AdminRestaurants() {
    await requireAdmin();
    const restaurantsList = await getAllRestaurantsList();
    return (
        <section className={styles['admin-restaurants']}>
            <RestaurantSelector restaurants={restaurantsList} />
            <div className={styles['admin-restaurants__create-block']}>
                или <ButtonLink variant="green" href={'/admin/restaurants/new'}>Создайте новый ресторан</ButtonLink>
            </div>
        </section>
    );
}
