import { NextRequest, NextResponse } from "next/server";
import { getRestaurantsByName } from "@/modules/restaurants/services/restaurant.service";
import { restaurantNameSearchSchema } from "@/modules/restaurants/models/restaurant.validators";
import { createApiError } from "@/core/error/createApiError";
import z from "zod";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
    try {
        const serachParams = request.nextUrl.searchParams;
        const queryRaw = serachParams.get('query');
        const cursorRaw = serachParams.get('cursor') || undefined;
        const validatedSearchParams = restaurantNameSearchSchema.safeParse({
            query: queryRaw,
            cursor: cursorRaw,
        });
        if (!validatedSearchParams.success) {
            return createApiError({
                code: "VALIDATION_ERROR",
                statusCode: 400,
                message: 'Ошибка валидации данный поискового запроса',
                fieldErrors: z.flattenError(validatedSearchParams.error).fieldErrors,
            })
        }
        const { query, cursor } = validatedSearchParams.data;
        const restaurants = await getRestaurantsByName(query, cursor);
        return NextResponse.json(restaurants, {
            headers: {
                'Cache-Control': 'no-store',
            },
        });

    } catch (error) {
        console.error('Restaurants serach error:', error);
        return createApiError({
            code: 'INTERNAL_ERROR',
            statusCode: 500,
            message: 'Не удалось выполнить поиск ресторанов',
        });
    }
};