import { requireAdmin } from "@/modules/admin/guards/requireAdmin";
import { AddRestaurantForm } from "@/modules/restaurants/components/add-restaurant-form/AddRestaurantForm";
import { prisma } from "@/core/db/prisma";

import styles from './page.module.scss';

const AddRestaurant = async () => {
    await requireAdmin();
    const cuisines = await prisma.cuisine.findMany({
        select: {
            id: true,
            name: true,
        },
        orderBy: {
            name: 'asc',
        }
    });
    return (
        <section className={styles["add-restaurant-page"]}>
            <h1 className={styles["add-restaurant-page__title"]}>Добавить ресторан</h1>
            <AddRestaurantForm cuisines={cuisines} />
        </section>
    )
};

export default AddRestaurant;