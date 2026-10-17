import { getRestaurantForEdit } from "@/modules/restaurants/services/restaurant.service";
import { EditRestaurantForm } from "@/modules/restaurants/components/edit-restaurant-form/EditRestaurantForm";
import { prisma } from "@/core/db/prisma";
import styles from "./page.module.scss";

const EditRestaurant = async ({params}: {params: Promise<{id: string}>}) => {
    const { id } = await params;
    const restaurant = await getRestaurantForEdit(id);
    if (!restaurant) {
        return;
    }
    const cuisines = await prisma.cuisine.findMany({
        select: {
            id: true,
            name: true,
        },
        orderBy: {
            name: 'asc',
        },
    });
    return (
        <section className={styles['edit-restaurant-page']}>
            <EditRestaurantForm data={restaurant} cuisines={cuisines} />
        </section>
    )
};
export default EditRestaurant;