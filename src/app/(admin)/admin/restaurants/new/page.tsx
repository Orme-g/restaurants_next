import { AddRestaurantForm } from "@/modules/restaurants/components/add-restaurant-form/AddRestaurantForm";
import { prisma } from "@/core/db/prisma";

import styles from './page.module.scss';

const AddRestaurant = async () => {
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
            <AddRestaurantForm cuisines={cuisines} />
        </section>
    )
};

export default AddRestaurant;