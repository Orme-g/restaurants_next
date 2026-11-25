import { z } from 'zod';

export const reviewFormSchema = z.object({
    positiveText: z.string({error: 'Неверный формат записи'}).trim().min(10, {error: 'Минимум 10 символов'}).max(1000, {error: "Максимум 1000 символов"}),
    negativeText: z.string({error: 'Неверный формат записи'}).trim().min(10, {error: 'Минимум 10 символов'}).max(1000, {error: "Максимум 1000 символов"}),
    rating: z.number({error: 'Укажите оценку'}).min(1, {error: "Минимальная оценка — 1"}).max(5, { error: "Максимальная оценка — 5" }),
})

export type TReviewFormData = z.infer<typeof reviewFormSchema>;

// export const reviewCursorSchema = z.uuid({error: 'Некорректный курсор пагинации'}).optional();
export const reviewCursorSchema = z.object({
    id: z.uuid({
        error: 'Некорректный ID курсора',
    }),
    updatedAt: z.iso.datetime({
        error: 'Некорректная дата курсора',
    }).transform((value) => new Date(value)),
}).optional();

export type TReviewCursor = z.infer<typeof reviewCursorSchema>;

export const reviewIdSchema = z.uuid({error: 'Некорректный ID отзыва'});

export const reviewModerationSchema = z.discriminatedUnion('status', [
    z.object({
        status: z.literal('PUBLISHED'),
        expectedUpdatedAt: z.iso.datetime(),
        moderationComment: z.null(),
    }),
    z.object({
        status: z.literal('REJECTED'),
        expectedUpdatedAt: z.iso.datetime(),
        moderationComment: z.string().trim().min(5, 'Укажите причину отказа').max(500, 'Максимум 500 символов'),
    }),
]);

export type TReviewModerationData = z.infer<typeof reviewModerationSchema>;

export const reviewStatusSchema = z.enum(['PUBLISHED', 'PENDING', 'REJECTED'], {error: 'Некорректный статус отзыва'});