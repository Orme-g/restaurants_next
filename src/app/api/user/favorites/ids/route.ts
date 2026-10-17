import { NextRequest, NextResponse } from "next/server";
import { validateSessionToken } from "@/modules/auth/services/auth.service";
import { getUserFavoriteRestaurantsIds } from "@/modules/users/services/user.service";
import { createApiError } from "@/core/error/createApiError";

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
    try {
        const token = request.cookies.get('session')?.value;
        if (!token) {
            return createApiError({
                code: 'UNAUTHORIZED',
                statusCode: 401,
                message: 'Необходима авторизация',
            })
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
        const favoriteRestaurants = await getUserFavoriteRestaurantsIds(userId);
        return NextResponse.json(favoriteRestaurants, {
            status: 200,
            headers: {
                "Cache-Control": "private, no-store",
            }
        });
    } catch(error) {
        console.error('Error getting IDs:', error);
        return createApiError({
            code: 'INTERNAL_ERROR',
            statusCode: 500,
            message: "Не удалось получить избранные рестораны",
        })
    }
}