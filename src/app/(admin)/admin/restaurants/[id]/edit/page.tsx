import { requireAdmin } from "@/modules/admin/guards/requireAdmin";
import { getRestaurantForEdit } from "@/modules/restaurants/services/restaurant.service";
import { EditRestaurantForm } from "@/modules/restaurants/components/edit-restaurant-form/EditRestaurantForm";
import { restaurantIdSchema } from "@/modules/restaurants/models/restaurant.validators";
import { notFound } from "next/navigation";
import { prisma } from "@/core/db/prisma";
import styles from "./page.module.scss";

const EditRestaurant = async ({params}: {params: Promise<{id: string}>}) => {
    await requireAdmin();
    const { id } = await params;
    const validatedId = restaurantIdSchema.safeParse(id);
    if (!validatedId.success) {
        notFound();
    }
    const restaurant = await getRestaurantForEdit(validatedId.data);
    if (!restaurant) {
        notFound();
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