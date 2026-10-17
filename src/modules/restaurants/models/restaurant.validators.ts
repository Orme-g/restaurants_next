import { z } from "zod";

export const restaurantsSearchSchema = z.object({
    subway: z.string(),
    cousine: z.string(),
    sortBy: z.enum(["cheap", "expensive"]),
});

export type IRestaurantSearchCriteria = z.infer<typeof restaurantsSearchSchema>;

export const optionalNumberSchema = z.preprocess(
    (value) => {
        if (value === '' || value === null || value === undefined) {
            return undefined;
        }
        return value;
    },
    z.coerce.number().optional()
);

export const optionalIntegerSchema = z.preprocess(
    (value) => {
        if (value === '' || value === null || value === undefined) {
            return undefined;
        }
        return value;
    },
    z.coerce.number().int().optional()
);

export const restaurantIdSchema = z.uuid({error: 'Ошибка валидации идентификатора ресторана'});