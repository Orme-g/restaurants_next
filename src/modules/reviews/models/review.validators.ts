import { z } from 'zod';

export const reviewFormSchema = z.object({
    positiveText: z.string({error: 'Неверный формат записи'}).trim().min(10, {error: 'Минимум 10 символов'}).max(1000, {error: "Максимум 1000 символов"}),
    negativeText: z.string({error: 'Неверный формат записи'}).trim().min(10, {error: 'Минимум 10 символов'}).max(1000, {error: "Максимум 1000 символов"}),
    rating: z.number({error: 'Укажите оценку'}).min(1, {error: "Минимальная оценка — 1"}).max(5, { error: "Максимальная оценка — 5" }),
})

export type TReviewFormData = z.infer<typeof reviewFormSchema>;

export const reviewCursorSchema = z.uuid({error: 'Некорректный курсор пагинации'}).optional();
