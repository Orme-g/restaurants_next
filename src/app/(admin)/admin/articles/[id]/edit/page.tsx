import { requireAdmin } from "@/modules/admin/guards/requireAdmin";
import { getArticleForEdit } from "@/modules/articles/services/article.service";
import { getAllRestaurantsList } from "@/modules/restaurants/repositories/restaurant.repo";
import { EditArticleForm } from "@/modules/articles/components/edit-article-form/EditArticleForm";
import { articleIdSchema } from "@/modules/articles/models/article.validators";
import { notFound } from "next/navigation";
import { prisma } from "@/core/db/prisma";
import styles from "./page.module.scss";

//test type 
import type { IArticleForEditDTO } from "@/modules/articles/models/article.dto";

const EditArticle = async ({params}: {params: Promise<{id: string}>}) => {
    await requireAdmin();
    const { id } = await params;
    // const validatedId = articleIdSchema.safeParse(id);
    // if (!validatedId.success) {
    //     notFound();
    // }
    // const article = await getArticleForEdit(id);
    const article: IArticleForEditDTO = {
        id: '123',
        title: 'Заголовок статьи',
        slug: null,
        shortDescription: 'Краткое описание статьи',
        mainImage: {
            kind: 'remote',
            previewUrl: 'https://storage.yandexcloud.net/weats-assets/restaurants/78fcc5b7-4a69-4c7b-a094-8a0dddc20832/main/2ae82348-4110-478d-a76c-687df91b03be.webp',
            mediaId: '2ae82348-4110-478d-a76c-687df91b03be',
            key: '2ae82348-4110-478d-a76c-687df91b03be-key',
        },
        status: 'PUBLISHED',
        type: 'RESTAURANT_REVIEW',
        content: {"time": 1793710864043,"blocks": [{"id": "IyoQ05myfP","data": {"text": "Ресторан «Банщики» расположен на Дегтярной улице в здании «Дегтярных бань». Интерьер и меню создают атмосферу уютного загородного дома, а редкий русский загородный дом обходится без бани."},"type": "paragraph"},{"id": "yU6DxJ0Jt5","data": {"text": "Основная концепция - русская кухня, переосмысленная командой проекта. Видение шеф-повара Станислава Левохо совмещает традиции домашнего застолья с использованием современных технологий, а подача раскрывает классические блюда с новой стороны."},"type": "paragraph"},{"id": "sCWl6K0vwU","data": {"text": "Ресторан идеально подходит как для делового обеда, так и для семейного праздника, но, чтобы прийти сюда особенный повод не нужен."},"type": "paragraph"}],"version": "2.31.6"},
        topics: ['0852d6be-5be3-4e52-8b94-bbb74c72c4bc'],
        restaurants: ['2bc8a70f-3def-4b81-b91a-c095ffcb4a25'],
        publishedAt: null,
    };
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
        <section className={styles['edit-article-page']}>
            <EditArticleForm restaurants={restaurants} topics={topics} initialData={article} />
        </section>
    )
};

export default EditArticle;