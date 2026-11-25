import { requireAdmin } from "@/modules/admin/guards/requireAdmin";
import { getAllRestaurantsList } from '@/modules/restaurants/services/restaurant.service';
import { AddArticleForm } from "@/modules/articles/components/add-article-form/AddArticleForm";
import { prisma } from "@/core/db/prisma";

import styles from './page.module.scss';

export default async function AddArticle() {
    await requireAdmin();
    const restaurants = await getAllRestaurantsList();
    const topics = await prisma.topic.findMany({
        select: {
            id: true,
            name: true,
        },
        orderBy: {
            name: 'asc',
        }
    })
    return (
        <section className={styles['add-article']}>
            <h1 className={styles['add-article__title']}>Добавить статью</h1>
            <AddArticleForm restaurants={restaurants} topics={topics} />
        </section>
    );
}