import type { ArticleTypes } from "@/generated/prisma";

export const articleTypeLabels: Record<ArticleTypes, string> = {
    RESTAURANT_REVIEW: 'Обзор ресторана',
    EVENT: 'Событие',
};

export const articleTypeOptions = Object.entries(articleTypeLabels).map(([value, label]) => {
    return {
        value,
        label,
    };
})