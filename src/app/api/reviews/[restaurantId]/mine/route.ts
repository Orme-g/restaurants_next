import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getUserReviewForRestaurant, updateUserReview } from "@/modules/reviews/services/reviews.services";
import { validateSessionToken } from "@/modules/auth/services/auth.service";
import { restaurantIdSchema } from "@/modules/restaurants/models/restaurant.validators";
import { createApiError } from "@/core/error/createApiError";
import { reviewFormSchema } from "@/modules/reviews/models/review.validators";
import { z } from "zod";
import { Prisma } from "@/generated/prisma";

export const runtime = 'nodejs';



export async function GET(request: NextRequest, { params } : { params: Promise<{ restaurantId: string }> }) {
    try {
        const token = request.cookies.get("session")?.value;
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
        const { restaurantId } = await params;
        const validatedRestaurantId = restaurantIdSchema.safeParse(restaurantId);
        if (!validatedRestaurantId.success) {
            return createApiError({
                code: "VALIDATION_ERROR",
                statusCode: 400,
                message: validatedRestaurantId.error.issues[0].message,
            });
        }
        const review = await getUserReviewForRestaurant(userId, validatedRestaurantId.data);
        return NextResponse.json(
            review,
            {
                status: 200,
                headers: {
                    "Cache-Control": "no-store",
                },
            },
        );

    } catch(error) {
        console.error(error);
        return createApiError({
            code: 'INTERNAL_ERROR',
            statusCode: 500,
            message: 'Не удалось получить отзыв пользователя',
        })
    }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise< { restaurantId: string } > }) {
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
        const { restaurantId } = await params;
        const validatedRestaurantId = restaurantIdSchema.safeParse(restaurantId);
        if (!validatedRestaurantId.success) {
            return createApiError({
                code: "VALIDATION_ERROR",
                statusCode: 400,
                message: validatedRestaurantId.error.issues[0].message,
            });
        }
        const updateBody = await request.json().catch(() => null);
        const validatedUpdateBody = reviewFormSchema.safeParse(updateBody);
        if (!validatedUpdateBody.success) {
            const errors = z.flattenError(validatedUpdateBody.error).fieldErrors;
            return createApiError({
                code: 'VALIDATION_ERROR',
                message: 'Ошибка валидации данных формы',
                statusCode: 400,
                fieldErrors: errors,
            })
        }
        const { review, restaurantSlug } = await updateUserReview(userId, validatedRestaurantId.data, validatedUpdateBody.data);
        if (restaurantSlug !== null) {
            revalidatePath(`/restaurants/${restaurantSlug}`);
        }
        return NextResponse.json(review, {
            status: 200,
            headers: {
                "Cache-Control": "no-store",
            },
        })
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === 'P2025') {
                return createApiError({
                    code: "NOT_FOUND",
                    statusCode: 404,
                    message: "Отзыв не найден",
                });
            }
            if (error.code === 'P2034') {
                return createApiError({
                    code: "CONFLICT",
                    statusCode: 409,
                    message: "Конфликт параллельных изменений. Повторите действие",
                });
            }
        }
        console.error("Update review error:", error);
        return createApiError({
            code: "INTERNAL_ERROR",
            statusCode: 500,
            message: "Не удалось обновить отзыв",
        });
    }
}