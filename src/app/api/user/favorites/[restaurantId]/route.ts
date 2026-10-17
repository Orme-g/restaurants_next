import { NextRequest, NextResponse } from "next/server";
import { validateSessionToken } from "@/modules/auth/services/auth.service";
import { createApiError } from "@/core/error/createApiError";
import { restaurantIdSchema } from "@/modules/restaurants/models/restaurant.validators";
import { addFavoriteRestaurant, removeFavoriteRestaurant } from "@/modules/users/services/user.service";
import { Prisma } from "@/generated/prisma";

export const runtime = 'nodejs';

export async function PUT(request: NextRequest, {params} : { params: Promise<{ restaurantId: string }> }) {
    try {
        const token = request.cookies.get('session')?.value;
        if (!token) {
            return createApiError({
                code: "UNAUTHORIZED",
                statusCode: 401,
                message: "Необходима авторизация",
            });
        }
        const userId = await validateSessionToken(token);
        if (!userId) {
            const response = createApiError({
                code: 'UNAUTHORIZED',
                statusCode: 401,
                message: "Сессия недействительна",
            });
            response.cookies.delete('session');
            return response;
        }
        const { restaurantId } = await params;
        const validatedRestaurantId = restaurantIdSchema.safeParse(restaurantId);
        if (!validatedRestaurantId.success) {
            return createApiError({
                code: 'VALIDATION_ERROR',
                message: validatedRestaurantId.error.issues[0].message,
                statusCode: 400,
            });
        }
        const result = await addFavoriteRestaurant(userId, validatedRestaurantId.data);
        return NextResponse.json(result, { status: 200 });

    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
            return createApiError({
                code: 'NOT_FOUND',
                statusCode: 404,
                message: 'Ресторан не найден',
            })
        }
        console.error("Add favorite restaurant error:", error);
        return createApiError({
            code: 'INTERNAL_ERROR',
            statusCode: 500,
            message: "Не удалось добавить ресторан в избранное",
        });
    }
}

export async function DELETE(request: NextRequest, {params} : { params: Promise<{ restaurantId: string }> }) {
    try {
        const token = request.cookies.get('session')?.value;
        if (!token) {
            return createApiError({
                code: "UNAUTHORIZED",
                statusCode: 401,
                message: "Необходима авторизация",
            });
        }
        const userId = await validateSessionToken(token);
        if (!userId) {
            const response = createApiError({
                code: 'UNAUTHORIZED',
                statusCode: 401,
                message: "Сессия недействительна",
            });
            response.cookies.delete('session');
            return response;
        }
        const { restaurantId } = await params;
        const validatedRestaurantId = restaurantIdSchema.safeParse(restaurantId);
        if (!validatedRestaurantId.success) {
            return createApiError({
                code: 'VALIDATION_ERROR',
                message: validatedRestaurantId.error.issues[0].message,
                statusCode: 400,
            });
        }
        const result = await removeFavoriteRestaurant(userId, validatedRestaurantId.data);
        return NextResponse.json(result, { status: 200 });

    } catch (error) {
        console.error("Remove favorite restaurant error:", error);
        return createApiError({
            code: 'INTERNAL_ERROR',
            statusCode: 500,
            message: "Не удалось удалить ресторан из избранного",
        });
    }
}