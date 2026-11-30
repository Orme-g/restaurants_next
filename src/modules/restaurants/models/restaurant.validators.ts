import { editorContentSchema } from "@/shared/models/editor.validators";
import { z } from "zod";

export const restaurantsSearchSchema = z.object({
    subway: z.string(),
    cousine: z.string(),
    sortBy: z.enum(["cheap", "expensive"]),
});

export type IRestaurantSearchCriteria = z.infer<typeof restaurantsSearchSchema>;

// export const optionalNumberSchema = z.preprocess(
//     (value) => {
//         if (value === '' || value === null || value === undefined) {
//             return undefined;
//         }
//         return value;
//     },
//     z.coerce.number().optional()
// );

// export const optionalIntegerSchema = z.preprocess(
//     (value) => {
//         if (value === '' || value === null || value === undefined) {
//             return undefined;
//         }
//         return value;
//     },
//     z.coerce.number().int().optional()
// );

export const restaurantIdSchema = z.uuid({error: 'Ошибка валидации идентификатора ресторана'});

export const restaurantPayloadSchema = z.object({
    name: z.string({error: 'Неверный формат данных'})
        .trim()
        .min(1, {error: 'Название не должно быть пустым'})
        .max(100, {error: 'Максимум 100 символов'}),
    shortDescription: z.string({error: 'Неверный формат данных'})
        .trim()
        .min(10, {error: 'Минимум 10 символов в описании'})
        .max(1000, {error: 'Максимум 1000 символов. Описание должно быть кратким'}),
    address: z.string({error: 'Неверный формат данных'})
        .trim()
        .min(5, {error: 'Заполните адрес'})
        .max(100, {error: 'Адрес слишком длинный, максимум 100 символов'}),
    averageBill: z.int({error: 'Неверный формат данных'})
        .min(0, {error: 'Значение должно быть больле 0'})
        .max(999999, {error: 'Максимальное значение 999999'})
        .optional(),
    phone: z.string({error: 'Неверный формат данных'})
        .trim()
        .min(7, {error: 'Минимум 7 символов'})
        .max(20, {error: 'Максимум 20 символов'})
        .optional(),
    city: z.string({error: 'Неверный формат данных'})
        .trim()
        .min(1, {error: 'Обязательное поле'})
        .max(100, {error: 'Слишком длинное название города'}),
    latitude: z.number({error: 'Неверный формат данных'})
        .min(-90, {error: 'Широта должна быть в пределах от -90 до 90'})
        .max(90, {error: 'Широта должна быть в пределах от -90 до 90'})
        .optional(),
    longitude: z.number({error: 'Неверный формат данных'})
        .min(-180, {error: 'Долгота должна быть в пределах от -180 до 180'})
        .max(180, {error: 'Долгота должна быть в пределах от -180 до 180'})
        .optional(),
    cuisines: z.array(
        z.uuid({error: 'Некорректный формат ID'}),
        {error: 'Некорректный формат данных. Ожидается массив'}
        ).min(1, {error: 'Выберите хотя бы 1 кухню'}),
    workingHours: z.array(
        z.object({
            days: z.string({error: 'Неверный формат данных'})
            .trim()
            .min(1, {error: 'Обязательное поле'})
            .max(5, {error: 'Формат записи ПН-ПТ, максимум 5 символов'}),
            from: z.iso.time({
                precision: -1,
                error: 'Укажите время начала работы в формате ЧЧ:ММ'
            }),
            to: z.iso.time({
                precision: -1,
                error: 'Укажите время окончания работы в формате ЧЧ:ММ'
            }),
        })
    ).default([]),
    menus: z.array(
        z.object({
            title: z.string({error: 'Неверный формат данных'})
                .trim()
                .min(1, {error: 'Заполните название меню'})
                .max(200, {error: 'Слишком длинное название, максимум 200 символов'}),
            url: z.url({error: 'Укажите корректную ссылку на меню'})
                .trim()
                .min(1, {error: 'Заполните ссылку на файл меню'})
                .max(200, {error: 'Слишком длинная ссылка на файл'})
        }),
    ).default([]),
    description: editorContentSchema.refine(
            ({ blocks }) => blocks.every(
            ({ type }) => type !== 'image' && type !== 'gallery',
        ),
        {
            error: 'Поле не поддерживает добавление изображений',
        },
    ),
    gallery: z.array(
        z.discriminatedUnion('kind', [
            z.object({
                kind: z.literal('remote'),
                mediaId: z.uuid({error: 'Неправильный идентификатор изображения'}),
                sortOrder: z.int({error: 'Порядок изображения должен быть целым числом'})
                    .min(0, {error: 'Порядок изображения не может быть отрицательным'}),
            }),
            z.object({
                kind: z.literal('local'),
                imageId: z.uuid({error: 'Неправильный идентификатор изображения'}),
                sortOrder: z.int({error: 'Порядок изображения должен быть целым числом'})
                    .min(0, {error: 'Порядок изображения не может быть отрицательным'}),
            }),
        ]),
    )
    .min(3, { error: 'Добавьте минимум 3 изображения в галерею' })
    .max(20, { error: 'Максимум 20 изображений в галерее' }),
});

export const restaurantFormSchema = restaurantPayloadSchema.omit({
    description: true,
    gallery: true,
})

export type TAddRestaurantFormData = z.infer<typeof restaurantFormSchema>;

export const createRestaurantPayloadSchema = restaurantPayloadSchema.extend({
    gallery: z.array(
        z.object({
            kind: z.literal('local'),
            imageId: z.uuid({error: 'Неправильный идентификатор изображения'}),
            sortOrder: z.int({error: 'Порядок изображения должен быть целым числом'})
            .min(0, {error: 'Порядок изображения не может быть отрицательным'}),
        })
    )
    .min(3, {error: 'Добавьте минимум 3 изображения в галерею'})
    .max(20, {error: 'Максимум 20 изображений в галерее'}),
});

export type TCreateRestaurantPayloadSchema = z.infer<typeof createRestaurantPayloadSchema>;

export const updateRestaurantPayloadSchema = restaurantPayloadSchema.extend({
    mainImage: z.discriminatedUnion('kind', [
        z.object({
            kind: z.literal('local'),
        }),
        z.object({
            kind: z.literal('remote'),
            mediaId: z.uuid({
                error: 'Неправильный идентификатор изображения',
            }),
        }),
    ]),
})

export type TUpdateRestaurantPayloadSchema = z.infer<typeof updateRestaurantPayloadSchema>;

export const imageFileSchema = z.file({
        error: 'Передайте файл изображения'
    })
    .min(1, {error: 'Загруженный файл изображения пустой'})
    .refine(
        (file) => file.type.startsWith('image/'),
        {error: 'Допустимы только изображения'},
    );

export const restaurantMainImageFileSchema = imageFileSchema
    .max(5 * 1024 * 1024, {
        error: 'Изображение для карточки - максимум 5мб',
    });

export const restaurantGalleryImageFileSchema = imageFileSchema
    .max(10 * 1024 * 1024, {
        error: 'Изображение галереи — максимум 10 МБ',
    });
export const restaurantNameSearchSchema = z.object({
    query: z.string({error: 'Неверный формат запроса'})
        .trim()
        .min(2, {error: 'Минимум 2 символа для поискового запроса'})
        .max(50, {error: 'Максимум 50 символов в поисковом запросе'}),
        cursor: restaurantIdSchema.optional(),
});
