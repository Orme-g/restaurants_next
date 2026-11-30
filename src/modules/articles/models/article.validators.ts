import { z } from 'zod';
import { ArticleTypes } from '@/generated/prisma';
import { editorContentSchema } from '@/shared/models/editor.validators';

export const articleFormBaseSchema = z.object({
    title: z.string({error: 'Неверный формат данных'})
        .trim()
        .min(1, {error: 'Название не должно быть пустым'})
        .max(100, {error: 'Максимум 100 символов'}),
    topics: z.array(
        z.uuid({error: 'Некорректный формат ID'}),
        {error: 'Некорректный формат данных. Ожидается массив'},
    ).default([]),
    type: z.enum(ArticleTypes, {error: 'Выберите тип статьи'}),
    restaurants: z.array(
        z.uuid({error: 'Некорректный формат ID'}),
        {error: 'Некорректный формат данных. Ожидается массив'},
    ).default([]),
})

export type TArticleFormBaseSchema = z.infer<typeof articleFormBaseSchema>;

export const articlePayloadDraftSchema = articleFormBaseSchema.extend({
    shortDescription: z.string({error: 'Неверный формат данных'})
        .trim()
        .max(1000, {error: 'Максимум 1000 символов. Описание должно быть кратким'})
        .optional(),
    content: editorContentSchema.optional(),
});

export type TArticlePayloadDraftSchema = z.infer<typeof articlePayloadDraftSchema>;

export const articlePayloadPublishSchema = articleFormBaseSchema.extend({
    shortDescription: z.string({error: 'Неверный формат данных'})
        .trim()
        .min(10, {error: 'Минимум 10 символов в описании'})
        .max(1000, {error: 'Максимум 1000 символов. Описание должно быть кратким'}),
    content: editorContentSchema,
}); 

export type TArticlePayloadPublishSchema = z.infer<typeof articlePayloadPublishSchema>;

export const articleCreatePayloadSchema = z.discriminatedUnion('status', [
    articlePayloadDraftSchema.extend({
        status: z.literal('DRAFT'),
    }),
    articlePayloadPublishSchema.extend({
        status: z.literal('PUBLISHED'),
    }),
]);

export type TArticleCreatePayloadSchema = z.infer<typeof articleCreatePayloadSchema>;

export const articleFormDraftSchema = articlePayloadDraftSchema.omit({
    content: true,
});

export const articleFormPublishSchema = articlePayloadPublishSchema
    .omit({content: true})

export type TArticleFormPublishSchema = z.infer<typeof articleFormPublishSchema>;

export const imageFileSchema = z.file({
        error: 'Передайте файл изображения'
    })
    .min(1, {error: 'Загруженный файл изображения пустой'})
    .refine(
        (file) => file.type.startsWith('image/'),
        {error: 'Допустимы только изображения'},
    );

export const articleMainImageFileSchema = imageFileSchema
    .max(5 * 1024 * 1024, {
        error: 'Изображение для карточки - максимум 5мб',
    });

export const articleImagesFileSchema = imageFileSchema
    .max(10 * 1024 * 1024, {
        error: 'Изображения в статье — максимум 10 МБ',
    });

export const articleIdSchema = z.uuid({error: 'Ошибка валидации идентификатора статьи'});

const articleMainImageSchema = z.discriminatedUnion('kind', [
    z.object({
        kind: z.literal('local'),
    }),
    z.object({
        kind: z.literal('remote'),
        mediaId: z.uuid({
            error: 'Некорректный ID обложки',
        }),
    }),
]);

export const articleUpdatePayloadSchema = z.discriminatedUnion('status', [
    articlePayloadPublishSchema.extend({
        status: z.literal('PUBLISHED'),
        mainImage: articleMainImageSchema,
    }),
    articlePayloadDraftSchema.extend({
        status: z.literal('DRAFT'),
        mainImage: articleMainImageSchema.nullable(),
    }),
]);

export type TArticleUpdatePayloadSchema =
    z.infer<typeof articleUpdatePayloadSchema>;